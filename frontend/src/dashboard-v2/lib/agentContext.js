/**
 * Builds the AnalysisContext payload sent to the AI agent.
 * Extracted from AgentPanel for testability.
 */

export const FACILITY_KO = {
  toilet: "장애인화장실",
  parking: "장애인주차장",
  charging: "휠체어충전소",
  elevator: "장애인승강기",
  bf_store: "무장애가게",
}

export const QUADRANT_KO = {
  P1: "우선개선(수요↑공급↓)",
  P2: "관찰(수요↑공급↑)",
  P3: "모니터(수요↓공급↓)",
  P4: "유지(수요↓공급↑)",
}

/**
 * Serialize all 4 dashboard tab data into a compact text block for the agent prompt.
 * @param {object} data - full dashboard data (summary, survey, hourly)
 * @param {string|null} selectedDong - currently selected dong name
 * @returns {string}
 */
export function buildExtraContext(data, selectedDong) {
  const lines = []

  // ── 랭킹 tab ───────────────────────────────────────────────────────────────
  lines.push("## 랭킹 (격차 순위 — 전체 18개 동)")
  lines.push("순위 | 행정동 | 총이동 | 휠체어% | 편의시설 | 수요/시설 | 우선부족시설")
  const sorted = [...data.summary.dongs].sort((a, b) => a.gap_rank - b.gap_rank)
  for (const d of sorted) {
    const deficit = (d.deficit_types ?? []).map((t) => FACILITY_KO[t] ?? t).join("·")
    lines.push(
      `${d.gap_rank}위 | ${d.name} | ${d.trips}건 | ${Math.round(d.wc_share * 100)}% | ` +
        `${d.supply_total}개 | ${d.trips_per_infra} | ${deficit}`
    )
  }

  // ── 매트릭스 tab ───────────────────────────────────────────────────────────
  lines.push("")
  lines.push("## 매트릭스 (수요-공급 4분면)")
  lines.push("행정동 | 휠체어수요 | 편의시설 | 분면")
  for (const d of sorted) {
    lines.push(
      `${d.name} | ${d.wc_trips}건 | ${d.supply_total}개 | ${d.quadrant}(${QUADRANT_KO[d.quadrant] ?? d.quadrant})`
    )
  }

  // ── 조사 우선순위 tab ──────────────────────────────────────────────────────
  lines.push("")
  lines.push("## 조사 우선순위 (WillChair 미조사 음식점)")
  lines.push("행정동 | 전체음식점 | 미조사 | BF커버리지 | 우선순위점수 | 최우선음식점(top3)")
  const surveyRows = [...data.survey.dongs].sort((a, b) => b.priority_score - a.priority_score)
  for (const s of surveyRows) {
    const top3 = (s.top_unsurveyed ?? [])
      .slice(0, 3)
      .map((r) => `${r.name}(${r.grid_trips}건)`)
      .join(", ")
    lines.push(
      `${s.dong} | ${s.restaurants}곳 | ${s.unsurveyed}곳 | ` +
        `${Math.round((s.bf_coverage ?? 0) * 100)}% | ${(s.priority_score ?? 0).toFixed(2)} | ${top3}`
    )
  }

  // ── 상세 tab ───────────────────────────────────────────────────────────────
  const detailDongs = selectedDong
    ? [sorted.find((d) => d.name === selectedDong)].filter(Boolean)
    : sorted.slice(0, 3)

  if (detailDongs.length > 0) {
    lines.push("")
    lines.push(
      selectedDong ? `## 상세: ${selectedDong}` : "## 상세: 격차 상위 3개 동"
    )
    for (const d of detailDongs) {
      const f = d.facilities ?? {}
      lines.push(`### ${d.name} (격차 ${d.gap_rank}위 / ${d.quadrant})`)
      lines.push(`- 총이동: ${d.trips}건 (휠체어 ${Math.round(d.wc_share * 100)}%, ${d.wc_trips}건)`)
      lines.push(`- 취소율: ${Math.round((d.cancel_rate ?? 0) * 100)}% (${d.cancelled}건)`)
      lines.push(
        `- 시설: 화장실 ${f.toilet ?? 0} / 주차 ${f.parking ?? 0} / ` +
          `충전 ${f.charging ?? 0} / 승강기 ${f.elevator ?? 0} / 무장애가게 ${f.bf_store ?? 0} (합계 ${d.supply_total})`
      )
      lines.push(`- 수요/시설: ${d.trips_per_infra}건`)
      lines.push(`- 음식점 ${d.restaurants}곳 중 BF 인증 ${f.bf_store ?? 0}곳 (${Math.round((d.bf_coverage ?? 0) * 100)}%)`)
      lines.push(
        `- 등록장애인: ${d.disabled}명 (1천명당 ${d.disabled_per_1k}명) / 65세이상 ${Math.round((d.elderly_share ?? 0) * 100)}%`
      )
      lines.push(`- 숨은수요: ${d.latent_rank}위 / 장애인1인당 연 ${d.demand_rate}건`)
      lines.push(`- 요약: ${d.summary_ko ?? ""}`)
    }
  }

  return lines.join("\n")
}

/**
 * Builds the full AnalysisContext payload for the agent.
 * @param {object} data - dashboard data
 * @param {object|null} dong - selected dong object or null
 * @param {string|null} selectedDong - selected dong name
 * @returns {object} AnalysisContext
 */
export function buildAnalysisContext(data, dong, selectedDong) {
  const f = dong?.facilities ?? {}
  return {
    facilityType: dong?.deficit_types?.[0] ?? "toilet",
    region: dong ? dong.name : "해운대구",
    walkGapM: 350,
    facilityCount: f.toilet ?? 0,
    gaps: [],
    covered: [],
    byFacilityType: dong
      ? [
          { facilityType: "toilet",   facilityCount: f.toilet   ?? 0, gaps: [], covered: [] },
          { facilityType: "parking",  facilityCount: f.parking  ?? 0, gaps: [], covered: [] },
          { facilityType: "charging", facilityCount: f.charging ?? 0, gaps: [], covered: [] },
          { facilityType: "elevator", facilityCount: f.elevator ?? 0, gaps: [], covered: [] },
        ]
      : [],
    extraContext: buildExtraContext(data, selectedDong),
  }
}
