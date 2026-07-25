"""Sample questions governors are likely to ask about Build-here-first analysis."""

from .schemas import AnalysisContext

FACILITY_LABELS = {
    "ko": {
        "toilet": "화장실",
        "parking": "주차",
        "elevator": "엘리베이터",
        "store": "매장",
        "restaurant": "식당",
    },
    "en": {
        "toilet": "restroom",
        "parking": "parking",
        "elevator": "elevator",
        "store": "store",
        "restaurant": "restaurant",
    },
}


def build_sample_questions(analysis: AnalysisContext | None, locale: str = "ko") -> list[str]:
    top = analysis.gaps[0].placeName if analysis and analysis.gaps else None
    ftype_id = analysis.facilityType if analysis else "toilet"
    labels = FACILITY_LABELS["en" if locale == "en" else "ko"]
    ftype = labels.get(ftype_id, ftype_id)
    region = analysis.region if analysis else "해운대구"
    n_gaps = len(analysis.gaps) if analysis else 0
    walk = analysis.walkGapM if analysis else 350
    other_types = []
    if analysis and analysis.byFacilityType:
        other_types = [
            s.facilityType
            for s in analysis.byFacilityType
            if s.facilityType != ftype_id and s.facilityCount > 0
        ]

    if locale == "en":
        qs = [
            f"Where should we add {ftype} facilities first in {region}?",
            "Which destinations have high Duribal demand but poor facility access?",
            "Explain the top priority place in plain language for a briefing.",
            f"How many gap places exceed the {walk}m nearest-facility threshold?",
            "What should we tell residents about why this site was prioritized?",
        ]
        if top:
            qs.insert(1, f"Why is “{top}” ranked as a priority build site?")
        if other_types:
            alt = labels.get(other_types[0], other_types[0])
            qs.append(f"What about {alt} — where are the biggest gaps?")
        if n_gaps:
            qs.append(f"Summarize the top {min(3, n_gaps)} gap places and nearest facilities.")
        return qs[:6]

    qs = [
        f"{region}에서 {ftype} 시설을 어디에 먼저 설치해야 하나요?",
        "두리발 수요는 높은데 시설이 부족한 목적지는 어디인가요?",
        "브리핑용으로 최우선 장소를 쉬운 말로 설명해 주세요.",
        f"최근접 시설이 {walk}m를 넘는 공백 장소는 몇 곳인가요?",
        "주민에게 왜 이곳이 우선인지 어떻게 설명하면 좋을까요?",
    ]
    if top:
        qs.insert(1, f"「{top}」이(가) 우선 설치 대상인 이유는 무엇인가요?")
    if other_types:
        alt = labels.get(other_types[0], other_types[0])
        qs.append(f"{alt}는 어떤가요 — 가장 큰 공백은 어디인가요?")
    if n_gaps:
        qs.append(f"상위 {min(3, n_gaps)}개 공백 장소와 최근접 시설을 요약해 주세요.")
    return qs[:6]
