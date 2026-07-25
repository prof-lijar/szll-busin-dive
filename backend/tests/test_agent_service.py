"""Tests for governor_agent service — pure logic only (no LLM calls)."""

import pytest
from langchain_core.messages import AIMessage

from app.modules.governor_agent.schemas import (
    AnalysisContext,
    AnalysisPlace,
    FacilityTypeAnalysis,
)
from app.modules.governor_agent.service import (
    _build_user_message,
    _extract_reply,
    format_analysis_block,
)


# ── fixtures ──────────────────────────────────────────────────────────────────

def make_place(name: str, trips: int = 10, nearest_m: float = 400.0) -> AnalysisPlace:
    return AnalysisPlace(
        placeName=name,
        demandCount=trips,
        nearestM=nearest_m,
        nearestName="테스트시설",
        isGap=True,
    )


def make_context(**kwargs) -> AnalysisContext:
    defaults = dict(
        facilityType="toilet",
        region="좌4동",
        walkGapM=350,
        facilityCount=7,
        gaps=[make_place("해운대백병원", trips=100, nearest_m=600)],
        covered=[make_place("마린시티", trips=50, nearest_m=120)],
        byFacilityType=[],
    )
    defaults.update(kwargs)
    return AnalysisContext(**defaults)


# ── format_analysis_block ─────────────────────────────────────────────────────

class TestFormatAnalysisBlock:
    def test_returns_placeholder_when_no_analysis(self):
        result = format_analysis_block(None)
        assert "No Build-here-first" in result

    def test_includes_region_and_threshold(self):
        ctx = make_context()
        result = format_analysis_block(ctx)
        assert "좌4동" in result
        assert "350 m" in result

    def test_includes_gap_places(self):
        ctx = make_context()
        result = format_analysis_block(ctx)
        assert "해운대백병원" in result
        assert "trips=100" in result
        assert "600 m" in result

    def test_includes_covered_places(self):
        ctx = make_context()
        result = format_analysis_block(ctx)
        assert "마린시티" in result
        assert "trips=50" in result

    def test_shows_none_when_gaps_empty(self):
        ctx = make_context(gaps=[])
        result = format_analysis_block(ctx)
        assert "(none)" in result

    def test_multi_facility_type_sections(self):
        ctx = make_context(
            byFacilityType=[
                FacilityTypeAnalysis(
                    facilityType="toilet",
                    facilityCount=7,
                    gaps=[make_place("A", trips=80, nearest_m=500)],
                    covered=[],
                ),
                FacilityTypeAnalysis(
                    facilityType="parking",
                    facilityCount=5,
                    gaps=[make_place("B", trips=30, nearest_m=700)],
                    covered=[],
                ),
            ]
        )
        result = format_analysis_block(ctx)
        assert "FACILITY TYPE: toilet" in result
        assert "FACILITY TYPE: parking" in result
        assert "A" in result
        assert "B" in result

    def test_extra_context_is_appended_when_provided(self):
        ctx = make_context(extraContext="## 랭킹\n1위 | 좌4동 | 7358건")
        result = format_analysis_block(ctx)
        assert "DASHBOARD LIVE DATA" in result
        assert "## 랭킹" in result
        assert "1위 | 좌4동" in result

    def test_extra_context_not_present_when_none(self):
        ctx = make_context(extraContext=None)
        result = format_analysis_block(ctx)
        assert "DASHBOARD LIVE DATA" not in result


# ── _build_user_message ───────────────────────────────────────────────────────

class TestBuildUserMessage:
    def test_always_instructs_korean_regardless_of_locale(self):
        for locale in ("ko", "en", "ja"):
            msg = _build_user_message(message="test", locale=locale, analysis=None)
            assert "한국어" in msg

    def test_user_question_is_in_output(self):
        msg = _build_user_message(message="좌4동 분석해줘", locale="ko", analysis=None)
        assert "좌4동 분석해줘" in msg

    def test_analysis_block_is_embedded(self):
        ctx = make_context()
        msg = _build_user_message(message="질문", locale="ko", analysis=ctx)
        assert "BUILD-HERE-FIRST PRE-ANALYSIS" in msg
        assert "해운대백병원" in msg


# ── _extract_reply ─────────────────────────────────────────────────────────────

class TestExtractReply:
    def test_extracts_string_content_from_ai_message(self):
        result = {"messages": [AIMessage(content="좌4동은 격차 1위입니다.")]}
        assert _extract_reply(result) == "좌4동은 격차 1위입니다."

    def test_takes_last_ai_message(self):
        result = {
            "messages": [
                AIMessage(content="첫 번째"),
                AIMessage(content="최종 답변"),
            ]
        }
        assert _extract_reply(result) == "최종 답변"

    def test_returns_empty_string_when_no_messages(self):
        assert _extract_reply({"messages": []}) == ""

    def test_handles_list_content_parts(self):
        msg = AIMessage(content=[{"type": "text", "text": "파트1"}, {"type": "text", "text": "파트2"}])
        result = {"messages": [msg]}
        assert _extract_reply(result) == "파트1파트2"

    def test_returns_empty_when_no_ai_message(self):
        from langchain_core.messages import HumanMessage
        result = {"messages": [HumanMessage(content="사람 메시지")]}
        assert _extract_reply(result) == ""


# ── AnalysisContext schema ────────────────────────────────────────────────────

class TestAnalysisContextSchema:
    def test_accepts_extra_context_field(self):
        ctx = AnalysisContext(extraContext="## 랭킹\n1위 | 좌4동")
        assert ctx.extraContext == "## 랭킹\n1위 | 좌4동"

    def test_extra_context_defaults_to_none(self):
        ctx = AnalysisContext()
        assert ctx.extraContext is None

    def test_full_context_round_trips(self):
        ctx = make_context(extraContext="extra data")
        dumped = ctx.model_dump()
        restored = AnalysisContext(**dumped)
        assert restored.extraContext == "extra data"
        assert restored.region == "좌4동"
