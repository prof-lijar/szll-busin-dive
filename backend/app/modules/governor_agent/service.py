"""Google ADK governor agent — answers in natural language from Build-here-first analysis."""

from __future__ import annotations

import json
import uuid
from collections.abc import AsyncIterator
from typing import Any

from google.adk.agents import LlmAgent
from google.adk.agents.run_config import RunConfig, StreamingMode
from google.adk.models.lite_llm import LiteLlm
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from app.core.config import settings
from .sample_questions import build_sample_questions
from .schemas import AnalysisContext, ChatMessage, FacilityTypeAnalysis

APP_NAME = "szll_governor_agent"

BASE_INSTRUCTION = """You are SZLL WAY's municipal planning assistant for Busan accessibility.
You help governors and planners understand where to add disability-support facilities
based on Duribal (special-needs transport) destinations vs nearby facilities.

Be concrete, brief, and decision-oriented.
Prefer place names, trip counts, and nearest-facility distance/name from the analysis block in the user message.
If data is insufficient, say so clearly.
Rules: Only use destinations listed in the analysis. Do not invent city-wide coverage.
High demand with a nearby facility is NOT a build gap.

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

_session_service = InMemorySessionService()
_runner: Runner | None = None


def _model_name() -> str:
    raw = settings.LETSUR_MODEL or "claude-sonnet-4-6"
    return raw if raw.startswith("openai/") else f"openai/{raw}"


def _api_key() -> str:
    return settings.LETSUR_API_KEY or ""


def _api_base() -> str:
    return settings.LETSUR_BASE_URL or "https://gw.letsur.ai/v1"


def _model_label() -> str:
    return settings.LETSUR_MODEL or "claude-sonnet-4-6"


def format_analysis_block(analysis: AnalysisContext | None) -> str:
    if not analysis:
        return "(No Build-here-first analysis payload was provided.)"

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
        "asks about toilet / parking / elevator / etc. Do not say a type is "
        "missing if its section appears here.",
    ]

    for slice_ in slices:
        lines.append("")
        lines.append(f"======== FACILITY TYPE: {slice_.facilityType} ========")
        lines.append(f"POIs of this type in dataset: {slice_.facilityCount}")
        lines.append("")
        lines.append(f"--- {slice_.facilityType.upper()} · FACILITY GAP (review for build) ---")
        if not slice_.gaps:
            lines.append("(none)")
        else:
            for i, g in enumerate(slice_.gaps[:10], 1):
                lines.append(
                    f"{i}. {g.placeName} | trips={g.demandCount} | "
                    f"nearest={g.nearestName or '—'} ({int(g.nearestM or 0)} m)"
                )

        lines.append("")
        lines.append(
            f"--- {slice_.facilityType.upper()} · HIGH DEMAND · FACILITY ALREADY NEARBY ---"
        )
        if not slice_.covered:
            lines.append("(none)")
        else:
            for i, g in enumerate(slice_.covered[:10], 1):
                lines.append(
                    f"{i}. {g.placeName} | trips={g.demandCount} | "
                    f"nearest={g.nearestName or '—'} ({int(g.nearestM or 0)} m)"
                )

    return "\n".join(lines)


def get_runner() -> Runner:
    global _runner
    if _runner is not None:
        return _runner

    api_key = _api_key()
    if not api_key:
        raise RuntimeError("LETSUR_API_KEY (or OPENAI_API_KEY) is not configured")

    model = LiteLlm(
        model=_model_name(),
        api_base=_api_base(),
        api_key=api_key,
    )
    agent = LlmAgent(
        model=model,
        name="governor_facility_agent",
        description="Explains Build-here-first facility gap analysis for municipal decision makers.",
        instruction=BASE_INSTRUCTION,
    )
    _runner = Runner(
        agent=agent,
        app_name=APP_NAME,
        session_service=_session_service,
    )
    return _runner


async def ensure_session(session_id: str | None, user_id: str = "governor") -> str:
    sid = session_id or str(uuid.uuid4())
    existing = await _session_service.get_session(
        app_name=APP_NAME, user_id=user_id, session_id=sid
    )
    if existing is None:
        await _session_service.create_session(
            app_name=APP_NAME, user_id=user_id, session_id=sid
        )
    return sid


def _build_prompt(
    *,
    message: str,
    locale: str,
    analysis: AnalysisContext | None,
    history: list[ChatMessage] | None,
) -> str:
    lang = "Respond in Korean." if locale != "en" else "Respond in English."
    analysis_block = format_analysis_block(analysis)

    history_note = ""
    if history:
        recent = history[-6:]
        history_note = "Recent chat:\n" + "\n".join(
            f"{m.role}: {m.content}" for m in recent
        )

    return f"""{lang}

BUILD-HERE-FIRST PRE-ANALYSIS:
{analysis_block}

{history_note}

User question:
{message}
"""


def _event_text(event: Any) -> str:
    if not event.content or not event.content.parts:
        return ""
    chunks: list[str] = []
    for part in event.content.parts:
        text = getattr(part, "text", None)
        if text:
            chunks.append(text)
    return "".join(chunks)


def _empty_reply(locale: str) -> str:
    if locale != "en":
        return "분석을 바탕으로 답변을 생성하지 못했습니다. API 키·모델 설정을 확인해 주세요."
    return "Could not generate a reply. Check API key and model settings."


def _sse(payload: dict[str, Any]) -> str:
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"


async def run_governor_chat(
    *,
    message: str,
    locale: str = "ko",
    session_id: str | None = None,
    analysis: AnalysisContext | None = None,
    history: list[ChatMessage] | None = None,
) -> dict[str, Any]:
    runner = get_runner()
    sid = await ensure_session(session_id)
    user_id = "governor"
    prompt = _build_prompt(
        message=message, locale=locale, analysis=analysis, history=history
    )
    content = types.Content(role="user", parts=[types.Part(text=prompt)])
    reply = ""
    async for event in runner.run_async(
        user_id=user_id,
        session_id=sid,
        new_message=content,
    ):
        if event.is_final_response():
            text = _event_text(event)
            if text:
                reply += text

    if not reply:
        reply = _empty_reply(locale)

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
        runner = get_runner()
        sid = await ensure_session(session_id)
    except Exception as e:
        yield _sse({"type": "error", "detail": str(e)})
        return

    user_id = "governor"
    prompt = _build_prompt(
        message=message, locale=locale, analysis=analysis, history=history
    )
    content = types.Content(role="user", parts=[types.Part(text=prompt)])
    run_config = RunConfig(streaming_mode=StreamingMode.SSE)

    yield _sse(
        {
            "type": "meta",
            "sessionId": sid,
            "model": _model_label(),
        }
    )

    reply = ""
    saw_partial = False

    try:
        async for event in runner.run_async(
            user_id=user_id,
            session_id=sid,
            new_message=content,
            run_config=run_config,
        ):
            text = _event_text(event)
            if not text:
                continue

            if getattr(event, "partial", False):
                saw_partial = True
                reply += text
                yield _sse({"type": "delta", "text": text})
            elif not saw_partial:
                # Models that only emit a final event
                reply = text
                yield _sse({"type": "delta", "text": text})
            else:
                # Authoritative full merge after partials — do not re-send
                reply = text

        if not reply:
            reply = _empty_reply(locale)
            yield _sse({"type": "delta", "text": reply})

        yield _sse(
            {
                "type": "done",
                "reply": reply,
                "sessionId": sid,
                "sampleQuestions": build_sample_questions(analysis, locale),
                "model": _model_label(),
            }
        )
    except Exception as e:
        yield _sse({"type": "error", "detail": f"Agent error: {e}"})
