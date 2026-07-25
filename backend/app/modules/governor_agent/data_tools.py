"""LangChain tools that read the pre-computed analysis JSON files.

The static data lives at frontend/public/dashboard-v2/data/ relative to the
monorepo root.  The tools expose summary-level facts so the agent can answer
questions that go beyond what the frontend passes in AnalysisContext.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Optional

from langchain.tools import tool

# ── data file paths ──────────────────────────────────────────────────────────

_REPO_ROOT = Path(__file__).resolve().parents[4]  # backend/app/modules/governor_agent → repo root
_DATA_DIR = _REPO_ROOT / "frontend" / "public" / "dashboard-v2" / "data"


@lru_cache(maxsize=1)
def _dong_summary() -> dict:
    with open(_DATA_DIR / "dong_summary.json", encoding="utf-8") as f:
        return json.load(f)


@lru_cache(maxsize=1)
def _survey_priority() -> dict:
    with open(_DATA_DIR / "survey_priority.json", encoding="utf-8") as f:
        return json.load(f)


@lru_cache(maxsize=1)
def _hourly() -> dict:
    with open(_DATA_DIR / "hourly.json", encoding="utf-8") as f:
        return json.load(f)


# ── tools ─────────────────────────────────────────────────────────────────────

@tool
def get_top_priority_dongs(n: int = 5) -> str:
    """Return the top N dongs (neighbourhoods) ranked by accessibility gap score.

    Each row contains: dong name, total trips, wheelchair trip share, total
    infrastructure count, trips-per-infra ratio, gap rank, quadrant label, and
    the pre-computed Korean summary sentence.

    Use this tool when the user asks which areas need the most improvement or
    wants an overview of the worst blind-spots.
    """
    data = _dong_summary()
    dongs = sorted(data.get("dongs", []), key=lambda d: d.get("gap_rank", 999))
    rows = []
    for d in dongs[:n]:
        rows.append(
            f"[{d['gap_rank']}순위] {d['name']} | "
            f"trips={d['trips']} wc={d.get('wc_share', 0):.0%} | "
            f"infra={d.get('supply_total', '?')} ratio={d.get('trips_per_infra', '?')} | "
            f"quadrant={d.get('quadrant', '?')} | "
            f"deficit={','.join(d.get('deficit_types', []))} | "
            f"{d.get('summary_ko', '')}"
        )
    return "\n".join(rows) if rows else "No data available."


@tool
def get_dong_details(dong_name: str) -> str:
    """Return detailed accessibility statistics for a specific dong (neighbourhood).

    Includes trip counts, wheelchair share, per-facility-type counts, BF store
    coverage, gap score, quadrant, latent demand stats, and the Korean summary.

    Use this when the user asks about a specific dong by name.
    """
    data = _dong_summary()
    name = dong_name.strip()
    for d in data.get("dongs", []):
        if d["name"] == name or name in d["name"]:
            fac = d.get("facilities", {})
            return (
                f"동: {d['name']}\n"
                f"총 이동: {d['trips']}건 (휠체어 {d.get('wc_share', 0):.0%})\n"
                f"취소율: {d.get('cancel_rate', 0):.1%}\n"
                f"시설 현황: 화장실={fac.get('toilet', 0)} 주차={fac.get('parking', 0)} "
                f"충전={fac.get('charging', 0)} 승강기={fac.get('elevator', 0)} "
                f"무장애가게={fac.get('bf_store', 0)} (합계={d.get('supply_total', 0)})\n"
                f"음식점: {d.get('restaurants', 0)}개 중 BF 인증 {d.get('facilities', {}).get('bf_store', 0)}개 "
                f"({d.get('bf_coverage', 0):.1%})\n"
                f"시설당 이동: {d.get('trips_per_infra', 0)}건\n"
                f"격차 순위: {d.get('gap_rank', '?')}위 / 쿼드런트: {d.get('quadrant', '?')}\n"
                f"우선 부족 시설: {', '.join(d.get('deficit_types', []))}\n"
                f"숨은수요 순위: {d.get('latent_rank', '?')}위\n"
                f"등록 장애인: {d.get('disabled', 0)}명 (1천명당 {d.get('disabled_per_1k', 0):.1f}명)\n"
                f"요약: {d.get('summary_ko', '')}\n"
                f"숨은수요 요약: {d.get('latent_summary_ko', '')}"
            )
    return f"'{dong_name}'에 대한 데이터를 찾을 수 없습니다. 유효한 동 이름을 확인해 주세요."


@tool
def get_survey_priorities(dong_name: Optional[str] = None) -> str:
    """Return the WillChair survey priority list — which unsurveyed restaurants to
    visit first for barrier-free assessment.

    If dong_name is provided, returns the top unsurveyed restaurants for that
    specific dong sorted by grid trip demand.  If omitted, returns the top 5
    dongs by priority score with their unsurveyed restaurant counts.

    Use this when the user asks which restaurants WillChair should survey next
    or wants to know about un-assessed restaurants in a specific area.
    """
    data = _survey_priority()
    dongs_data = data.get("dongs", [])

    if dong_name:
        name = dong_name.strip()
        for d in dongs_data:
            if d["dong"] == name or name in d["dong"]:
                shops = d.get("top_unsurveyed", [])[:10]
                lines = [
                    f"[{d['dong']}] 우선조사 음식점 (미조사 {d['unsurveyed']}개 / 전체 {d['restaurants']}개)",
                    f"BF 커버리지: {d.get('bf_coverage', 0):.1%} | 우선순위 점수: {d.get('priority_score', 0):.2f}",
                ]
                for i, s in enumerate(shops, 1):
                    lines.append(f"  {i}. {s['name']} ({s['category']}) — 인근 이동수요 {s['grid_trips']}건")
                return "\n".join(lines)
        return f"'{dong_name}'에 대한 조사 우선순위 데이터를 찾을 수 없습니다."

    # Summary: top 5 dongs
    top = sorted(dongs_data, key=lambda d: d.get("priority_score", 0), reverse=True)[:5]
    lines = ["WillChair 조사 우선순위 상위 5개 동:"]
    for d in top:
        lines.append(
            f"  {d['dong']}: 미조사 {d['unsurveyed']}개 / 전체 {d['restaurants']}개 "
            f"(BF {d.get('bf_coverage', 0):.1%}) — 점수 {d.get('priority_score', 0):.2f}"
        )
    return "\n".join(lines)


@tool
def get_hourly_demand_pattern() -> str:
    """Return the hourly Duriball trip demand pattern across all dongs.

    Shows which hours have peak demand.  Use this when the user asks about
    when wheelchair transport demand peaks or wants to understand trip timing.
    """
    data = _hourly()
    hours = data.get("hours", [])
    if not hours:
        return "시간대별 수요 데이터가 없습니다."

    peak = max(hours, key=lambda h: h.get("trips", 0))
    lines = [
        f"전체 시간대별 이동 패턴 (피크: {peak.get('hour', '?')}시 — {peak.get('trips', 0)}건):"
    ]
    for h in hours:
        bar = "█" * min(int(h.get("trips", 0) / 200), 20)
        lines.append(f"  {h.get('hour', '?'):02d}시: {bar} {h.get('trips', 0)}건")
    return "\n".join(lines)


# ── exported list for agent ───────────────────────────────────────────────────

ALL_TOOLS = [
    get_top_priority_dongs,
    get_dong_details,
    get_survey_priorities,
    get_hourly_demand_pattern,
]
