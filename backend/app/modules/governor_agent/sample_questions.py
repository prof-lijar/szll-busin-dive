"""Generate exactly 3 data-driven sample questions for the governor agent.

Questions are derived from the actual analysis signals — top gap place, most
deficient facility type, alternative types, walk threshold — so each set is
unique to the current dong and data state, not a static template.
"""

from __future__ import annotations

from .schemas import AnalysisContext, FacilityTypeAnalysis

FACILITY_KO = {
    "toilet":   "장애인 화장실",
    "parking":  "장애인 주차장",
    "charging": "휠체어 충전소",
    "elevator": "장애인용 승강기",
    "bf_store": "무장애가게",
    "store":    "무장애가게",
}

FACILITY_EN = {
    "toilet":   "accessible restroom",
    "parking":  "accessible parking",
    "charging": "wheelchair charging station",
    "elevator": "accessible elevator",
    "bf_store": "barrier-free store",
    "store":    "barrier-free store",
}


def _label(ftype: str, locale: str) -> str:
    d = FACILITY_EN if locale == "en" else FACILITY_KO
    return d.get(ftype, ftype)


def _most_urgent_type(analysis: AnalysisContext) -> str | None:
    """Return the facility type with the most gap places across byFacilityType."""
    if not analysis.byFacilityType:
        return None
    ranked: list[FacilityTypeAnalysis] = sorted(
        analysis.byFacilityType, key=lambda s: len(s.gaps), reverse=True
    )
    return ranked[0].facilityType if ranked else None


def _alt_type(analysis: AnalysisContext) -> str | None:
    """Return a second facility type (different from primary) that has gaps."""
    primary = analysis.facilityType
    for s in analysis.byFacilityType:
        if s.facilityType != primary and len(s.gaps) > 0:
            return s.facilityType
    return None


def build_sample_questions(
    analysis: AnalysisContext | None,
    locale: str = "ko",  # kept for API compatibility; questions are always Korean
) -> list[str]:
    """Return exactly 3 Korean questions tailored to the current analysis context."""

    if analysis is None:
        return [
            "해운대구에서 접근성 격차가 가장 큰 동은 어디인가요?",
            "휠체어 충전소가 가장 시급한 지역은 어디인가요?",
            "WillChair가 먼저 조사해야 할 음식점은 어디인가요?",
        ]

    region = analysis.region
    primary = analysis.facilityType
    top_gap = analysis.gaps[0].placeName if analysis.gaps else None
    n_gaps = len(analysis.gaps)
    walk = analysis.walkGapM
    urgent = _most_urgent_type(analysis) or primary
    alt = _alt_type(analysis)

    urgent_label = _label(urgent, "ko")
    primary_label = _label(primary, "ko")

    # Q1 — most urgent facility in this specific dong
    if urgent == primary:
        q1 = (
            f"{region}에서 {urgent_label}이(가) {n_gaps}곳 부족한데, "
            f"어디부터 설치해야 하나요?"
        )
    else:
        urgent_gaps = next(
            (len(s.gaps) for s in analysis.byFacilityType if s.facilityType == urgent), 0
        )
        q1 = (
            f"{region}에서 가장 시급한 시설은 {urgent_label}({urgent_gaps}곳 공백)인가요, "
            f"아니면 {primary_label}({n_gaps}곳 공백)인가요?"
        )

    # Q2 — specific top-gap place, or walk-distance insight
    if top_gap:
        q2 = (
            f"「{top_gap}」이(가) 우선 설치 대상인 이유를 "
            f"주민 브리핑용으로 간단히 설명해 주세요."
        )
    else:
        q2 = (
            f"{region}에서 최근접 {primary_label}이(가) {walk}m를 넘는 "
            f"두리발 목적지는 몇 곳이고, 가장 먼 곳은 어디인가요?"
        )

    # Q3 — alternative facility type, top-3 coverage, or survey fallback
    if alt:
        alt_label = _label(alt, "ko")
        q3 = (
            f"{primary_label} 외에도 {alt_label}이(가) 부족한데, "
            f"예산이 한정될 경우 어느 시설을 먼저 설치해야 하나요?"
        )
    elif n_gaps >= 3:
        q3 = (
            f"상위 3개 공백 장소에 {primary_label}을(를) 동시에 설치하면 "
            f"커버되는 두리발 수요는 얼마나 되나요?"
        )
    else:
        q3 = (
            f"WillChair가 {region}에서 배리어프리 조사를 "
            f"가장 먼저 해야 할 음식점은 어디인가요?"
        )

    return [q1, q2, q3]
