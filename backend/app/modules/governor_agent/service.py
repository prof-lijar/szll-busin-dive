"""LangChain v1.x governor agent (LangGraph-based).

Uses `langchain.agents.create_agent` (LangChain ≥1.0) which returns a
CompiledStateGraph.  Input/output: {"messages": [...]}.

The API contract (function signatures, SSE format) is unchanged so the router
and frontend require no modifications.
"""

from __future__ import annotations

import json
import uuid
from collections.abc import AsyncIterator
from typing import Any

from langchain.agents import create_agent
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from app.core.config import settings
from .data_tools import ALL_TOOLS
from .sample_questions import build_sample_questions
from .schemas import AnalysisContext, ChatMessage, FacilityTypeAnalysis

# ── system prompt ─────────────────────────────────────────────────────────────

BASE_INSTRUCTION = """당신은 부산 접근성 정책을 위한 SZLL WAY 도시계획 상담 에이전트입니다.
**반드시 한국어로만 답하세요. 질문이 영어로 들어와도 항상 한국어로 답합니다.**

You are SZLL WAY's municipal planning assistant for Busan accessibility.
You help governors and planners understand where to add disability-support facilities
based on Duribal (special-needs transport) destinations vs nearby facilities.

Be concrete, brief, and decision-oriented.
Prefer place names, trip counts, and nearest-facility distance/name from the analysis block in the user message.
If data is insufficient, say so clearly.
Rules: Only use destinations listed in the analysis. Do not invent city-wide coverage.
High demand with a nearby facility is NOT a build gap.

## Tools available
You have tools to look up:
- Top priority dongs by accessibility gap (get_top_priority_dongs)
- Detailed stats for any specific dong (get_dong_details)
- WillChair survey priorities — which restaurants to assess next (get_survey_priorities)
- Hourly demand patterns (get_hourly_demand_pattern)

Use these tools when the user asks about data beyond what is in the BUILD-HERE-FIRST block,
or when they ask about a specific dong or survey priorities.

## Multi-facility analysis
The pre-analysis may include several facility types (toilet, parking, elevator, …)
under separate sections. The "UI map filter" is only what the map is showing —
it does NOT mean other types lack data.
When the user asks about parking, toilet, elevator, or another type, answer from
THAT type's section in the analysis. Never claim a type is unavailable if its
section is present with POI counts and gap/covered lists.

## Output format (required)
Reply in clean GitHub-Flavored Markdown that renders well in a narrow side panel:
- Start with a short **bold one-line answer**, then a horizontal rule (`---`).
- Use `##` / `###` section headings (no giant `#` titles).
- Prefer a compact markdown **table** for key facts (2 columns: Situation | Detail).
- Use a short blockquote (`> …`) for the resident-facing takeaway.
- Keep lists tight; bold numbers and place names.
- Do not wrap the whole reply in a code fence.
- Avoid decorative ASCII art or emoji.
"""

# ── in-memory session store ───────────────────────────────────────────────────

# Maps session_id → list of LangChain message objects
_sessions: dict[str, list] = {}

# ── agent factory ─────────────────────────────────────────────────────────────

_agent: Any = None  # CompiledStateGraph


def _get_agent():
    global _agent
    if _agent is not None:
        return _agent

    api_key = settings.LETSUR_API_KEY
    if not api_key:
        raise RuntimeError("LETSUR_API_KEY (or OPENAI_API_KEY) is not configured")

    llm = ChatOpenAI(
        model=settings.LETSUR_MODEL or "claude-sonnet-4-6",
        openai_api_key=api_key,
        base_url=settings.LETSUR_BASE_URL or "https://gw.letsur.ai/v1",
        streaming=True,
        temperature=0.3,
    )

    _agent = create_agent(
        model=llm,
        tools=ALL_TOOLS,
        system_prompt=BASE_INSTRUCTION,
    )
    return _agent


# ── helpers ───────────────────────────────────────────────────────────────────

def _model_label() -> str:
    return settings.LETSUR_MODEL or "claude-sonnet-4-6"


def _empty_reply(locale: str) -> str:
    if locale != "en":
        return "분석을 바탕으로 답변을 생성하지 못했습니다. API 키·모델 설정을 확인해 주세요."
    return "Could not generate a reply. Check API key and model settings."


def _sse(payload: dict[str, Any]) -> str:
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"


def format_analysis_block(analysis: AnalysisContext | None) -> str:
    if not analysis:
        return "(No Build-here-first analysis payload was provided — use tools to look up data.)"

    if analysis.byFacilityType:
        slices = list(analysis.byFacilityType)
    else:
        slices = [
            FacilityTypeAnalysis(
                facilityType=analysis.facilityType,
                facilityCount=analysis.facilityCount,
                gaps=analysis.gaps,
                covered=analysis.covered,
            )
        ]

    lines = [
        f"Region: {analysis.region}",
        f"Walk-gap threshold: {analysis.walkGapM} m",
        f"UI map filter (display only): {analysis.facilityType}",
        f"Facility types in this pre-analysis: {', '.join(s.facilityType for s in slices)}",
        "",
        "IMPORTANT: Use the matching facility-type section below when the user "
        "asks about toilet / parking / elevator / etc.",
    ]

    for slice_ in slices:
        lines.append("")
        lines.append(f"======== FACILITY TYPE: {slice_.facilityType} ========")
        lines.append(f"POIs of this type in dataset: {slice_.facilityCount}")
        lines.append("")
        lines.append(f"--- {slice_.facilityType.upper()} · FACILITY GAP ---")
        if not slice_.gaps:
            lines.append("(none)")
        else:
            for i, g in enumerate(slice_.gaps[:10], 1):
                lines.append(
                    f"{i}. {g.placeName} | trips={g.demandCount} | "
                    f"nearest={g.nearestName or '—'} ({int(g.nearestM or 0)} m)"
                )
        lines.append("")
        lines.append(f"--- {slice_.facilityType.upper()} · HIGH DEMAND · FACILITY NEARBY ---")
        if not slice_.covered:
            lines.append("(none)")
        else:
            for i, g in enumerate(slice_.covered[:10], 1):
                lines.append(
                    f"{i}. {g.placeName} | trips={g.demandCount} | "
                    f"nearest={g.nearestName or '—'} ({int(g.nearestM or 0)} m)"
                )

    if analysis.extraContext:
        lines.append("")
        lines.append("======== DASHBOARD LIVE DATA (상세/랭킹/조사우선순위/매트릭스) ========")
        lines.append(analysis.extraContext)

    return "\n".join(lines)


def _build_user_message(
    *,
    message: str,
    locale: str,
    analysis: AnalysisContext | None,
) -> str:
    lang = "항상 한국어로 답하세요. (Always respond in Korean, regardless of the language used in the question.)"
    analysis_block = format_analysis_block(analysis)
    return (
        f"{lang}\n\n"
        f"BUILD-HERE-FIRST PRE-ANALYSIS:\n{analysis_block}\n\n"
        f"User question:\n{message}"
    )


def _history_to_messages(history: list[ChatMessage] | None) -> list:
    if not history:
        return []
    msgs = []
    for m in history[-6:]:
        if m.role == "user":
            msgs.append(HumanMessage(content=m.content))
        elif m.role == "assistant":
            msgs.append(AIMessage(content=m.content))
    return msgs


def _get_or_create_session(session_id: str | None) -> str:
    sid = session_id or str(uuid.uuid4())
    if sid not in _sessions:
        _sessions[sid] = []
    return sid


def _extract_reply(result: dict) -> str:
    """Extract text reply from CompiledStateGraph output."""
    messages = result.get("messages", [])
    for msg in reversed(messages):
        if isinstance(msg, AIMessage):
            content = msg.content
            if isinstance(content, str):
                return content
            if isinstance(content, list):
                return "".join(
                    p.get("text", "") for p in content if isinstance(p, dict)
                )
    return ""


# ── public API ────────────────────────────────────────────────────────────────

async def run_governor_chat(
    *,
    message: str,
    locale: str = "ko",
    session_id: str | None = None,
    analysis: AnalysisContext | None = None,
    history: list[ChatMessage] | None = None,
) -> dict[str, Any]:
    agent = _get_agent()
    sid = _get_or_create_session(session_id)

    user_text = _build_user_message(message=message, locale=locale, analysis=analysis)
    prior = _history_to_messages(history) or _sessions.get(sid, [])
    messages = prior + [HumanMessage(content=user_text)]

    result = await agent.ainvoke({"messages": messages})
    reply = _extract_reply(result) or _empty_reply(locale)

    _sessions[sid] = messages + [AIMessage(content=reply)]

    return {
        "reply": reply,
        "sessionId": sid,
        "sampleQuestions": build_sample_questions(analysis, locale),
        "model": _model_label(),
    }


async def stream_governor_chat(
    *,
    message: str,
    locale: str = "ko",
    session_id: str | None = None,
    analysis: AnalysisContext | None = None,
    history: list[ChatMessage] | None = None,
) -> AsyncIterator[str]:
    """Yield SSE frames: meta → delta* → done | error."""
    try:
        agent = _get_agent()
    except Exception as e:
        yield _sse({"type": "error", "detail": str(e)})
        return

    sid = _get_or_create_session(session_id)
    user_text = _build_user_message(message=message, locale=locale, analysis=analysis)
    prior = _history_to_messages(history) or _sessions.get(sid, [])
    messages = prior + [HumanMessage(content=user_text)]

    yield _sse({"type": "meta", "sessionId": sid, "model": _model_label()})

    reply = ""

    try:
        async for event in agent.astream_events(
            {"messages": messages},
            version="v2",
        ):
            kind = event.get("event", "")

            if kind == "on_chat_model_stream":
                chunk = event["data"].get("chunk")
                if chunk is None:
                    continue
                content = chunk.content
                if isinstance(content, str) and content:
                    reply += content
                    yield _sse({"type": "delta", "text": content})
                elif isinstance(content, list):
                    for part in content:
                        text = part.get("text", "") if isinstance(part, dict) else ""
                        if text:
                            reply += text
                            yield _sse({"type": "delta", "text": text})

        if not reply:
            reply = _empty_reply(locale)
            yield _sse({"type": "delta", "text": reply})

        _sessions[sid] = messages + [AIMessage(content=reply)]

        yield _sse({
            "type": "done",
            "reply": reply,
            "sessionId": sid,
            "sampleQuestions": build_sample_questions(analysis, locale),
            "model": _model_label(),
        })

    except Exception as e:
        yield _sse({"type": "error", "detail": f"Agent error: {e}"})
