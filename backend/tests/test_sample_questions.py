"""Tests for the data-driven sample question generator."""

import pytest
from app.modules.governor_agent.sample_questions import build_sample_questions
from app.modules.governor_agent.schemas import (
    AnalysisContext,
    AnalysisPlace,
    FacilityTypeAnalysis,
)


def place(name: str, m: float = 500) -> AnalysisPlace:
    return AnalysisPlace(placeName=name, demandCount=10, nearestM=m, nearestName="x")


def ctx(**kw) -> AnalysisContext:
    defaults = dict(
        facilityType="toilet",
        region="좌4동",
        walkGapM=350,
        facilityCount=7,
        gaps=[place("해운대백병원", 600), place("좌동시장", 450), place("대동아파트", 400)],
        covered=[place("마린시티", 120)],
        byFacilityType=[
            FacilityTypeAnalysis(
                facilityType="toilet",
                facilityCount=7,
                gaps=[place("해운대백병원"), place("좌동시장")],
                covered=[],
            ),
            FacilityTypeAnalysis(
                facilityType="parking",
                facilityCount=5,
                gaps=[place("대동아파트"), place("백병원앞")],
                covered=[],
            ),
        ],
    )
    defaults.update(kw)
    return AnalysisContext(**defaults)


class TestBuildSampleQuestions:
    def test_always_returns_exactly_3(self):
        assert len(build_sample_questions(ctx(), "ko")) == 3
        assert len(build_sample_questions(ctx(), "en")) == 3

    def test_returns_3_even_when_no_analysis(self):
        assert len(build_sample_questions(None, "ko")) == 3
        assert len(build_sample_questions(None, "en")) == 3

    def test_questions_reference_the_actual_region(self):
        qs = build_sample_questions(ctx(region="반송2동"), "ko")
        # At least one question should mention the dong
        assert any("반송2동" in q for q in qs)

    def test_q1_mentions_most_urgent_facility_type(self):
        qs = build_sample_questions(ctx(), "ko")
        # toilet has 2 gaps, parking has 2 gaps — either should appear in Q1
        assert "화장실" in qs[0] or "주차장" in qs[0]

    def test_q2_mentions_top_gap_place_when_gaps_exist(self):
        qs = build_sample_questions(ctx(), "ko")
        assert "해운대백병원" in qs[1]

    def test_q2_uses_walk_threshold_when_no_gaps(self):
        qs = build_sample_questions(ctx(gaps=[]), "ko")
        assert "350m" in qs[1] or "350" in qs[1]

    def test_q3_mentions_alt_facility_type_when_available(self):
        qs = build_sample_questions(ctx(), "ko")
        # parking is the alt type — should appear in Q3
        assert "주차장" in qs[2]

    def test_q3_falls_back_to_survey_when_no_alt_type(self):
        qs = build_sample_questions(
            ctx(
                byFacilityType=[
                    FacilityTypeAnalysis(
                        facilityType="toilet", facilityCount=7,
                        gaps=[place("A")], covered=[],
                    )
                ]
            ),
            "ko",
        )
        assert "WillChair" in qs[2] or "배리어프리" in qs[2] or "상위" in qs[2]

    def test_english_questions_reference_region(self):
        qs = build_sample_questions(ctx(region="반송2동"), "en")
        assert any("반송2동" in q for q in qs)

    def test_english_q2_mentions_top_gap_place(self):
        qs = build_sample_questions(ctx(), "en")
        assert "해운대백병원" in qs[1]

    def test_no_duplicate_questions(self):
        qs = build_sample_questions(ctx(), "ko")
        assert len(set(qs)) == 3

    def test_questions_differ_per_dong(self):
        qs_jwa = build_sample_questions(ctx(region="좌4동"), "ko")
        qs_ban = build_sample_questions(ctx(region="반송2동"), "ko")
        # At least Q1 or Q2 should differ when the region changes
        assert qs_jwa[0] != qs_ban[0] or qs_jwa[1] != qs_ban[1]
