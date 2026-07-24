/** 송정동 250m 격자 mock — 이후 API 연동 지점 */

export const GAP_LEVELS = {
  low: { id: "low", label: "낮은 격차", color: "#1a7f4b", bg: "#e4f6ec" },
  medium: { id: "medium", label: "보통 격차", color: "#9a6b12", bg: "#fff3d6" },
  high: { id: "high", label: "높은 격차", color: "#c45c1a", bg: "#ffe8d6" },
  critical: { id: "critical", label: "매우 높은 격차", color: "#b42318", bg: "#fdecea" },
  check: { id: "check", label: "데이터 확인 필요", color: "#5b6b75", bg: "#e8eef1" },
}

export const FACILITY_TYPES = [
  { id: "barrierFree", label: "배리어프리 장소" },
  { id: "restroom", label: "장애인 화장실" },
  { id: "parking", label: "장애인 주차장" },
  { id: "charging", label: "휠체어 충전소" },
  { id: "elevator", label: "장애인 엘리베이터" },
]

export const WHEELCHAIR_OPTIONS = [
  { id: "all", label: "전체" },
  { id: "manual", label: "수동" },
  { id: "power", label: "전동" },
]

export const TIME_OPTIONS = [
  { id: "all", label: "전체" },
  { id: "morning", label: "오전" },
  { id: "afternoon", label: "오후" },
  { id: "evening", label: "저녁" },
]

export const REGION_OPTIONS = [{ id: "songjeong", label: "송정동" }]

/** UI / 데이터 품질 상태 */
export const DATA_STATES = [
  "loading",
  "success",
  "empty",
  "error",
  "missing",
  "stale",
  "conflicting",
]

/**
 * 8x6 = 48 cells covering Songjeong mock area
 * row 0 = north, col 0 = west
 */
function buildCells() {
  const presets = [
    // [row, col, gap, quality, completed, canceled, demandNorm, demandGrade, supply]
    [0, 0, "low", "success", 42, 2, 0.22, "낮음", 0.81],
    [0, 1, "medium", "success", 38, 5, 0.41, "보통", 0.62],
    [0, 2, "high", "stale", 55, 11, 0.68, "높음", 0.34],
    [0, 3, "critical", "success", 71, 18, 0.91, "매우 높음", 0.18],
    [0, 4, "check", "missing", 0, 0, null, "—", null],
    [0, 5, "low", "success", 29, 1, 0.18, "낮음", 0.88],
    [0, 6, "medium", "success", 33, 4, 0.39, "보통", 0.55],
    [0, 7, "high", "conflicting", 48, 9, 0.72, "높음", 0.4],

    [1, 0, "medium", "success", 36, 3, 0.44, "보통", 0.58],
    [1, 1, "low", "success", 51, 2, 0.2, "낮음", 0.9],
    [1, 2, "critical", "success", 88, 21, 0.95, "매우 높음", 0.12],
    [1, 3, "high", "stale", 60, 10, 0.7, "높음", 0.29],
    [1, 4, "medium", "success", 40, 6, 0.46, "보통", 0.5],
    [1, 5, "check", "missing", null, null, null, "—", null],
    [1, 6, "low", "success", 27, 1, 0.15, "낮음", 0.86],
    [1, 7, "high", "success", 57, 12, 0.74, "높음", 0.31],

    [2, 0, "high", "success", 64, 14, 0.77, "높음", 0.27],
    [2, 1, "critical", "error", 92, 24, 0.98, "매우 높음", 0.09],
    [2, 2, "medium", "success", 35, 4, 0.43, "보통", 0.61],
    [2, 3, "low", "success", 22, 1, 0.12, "낮음", 0.93],
    [2, 4, "check", "empty", 0, 0, 0, "없음", 0],
    [2, 5, "medium", "success", 31, 5, 0.4, "보통", 0.57],
    [2, 6, "high", "stale", 49, 8, 0.69, "높음", 0.33],
    [2, 7, "low", "success", 25, 2, 0.17, "낮음", 0.84],

    [3, 0, "low", "success", 30, 2, 0.19, "낮음", 0.87],
    [3, 1, "medium", "success", 37, 5, 0.42, "보통", 0.59],
    [3, 2, "high", "success", 58, 11, 0.71, "높음", 0.3],
    [3, 3, "critical", "success", 79, 19, 0.93, "매우 높음", 0.15],
    [3, 4, "medium", "conflicting", 44, 7, 0.48, "보통", 0.52],
    [3, 5, "low", "success", 28, 1, 0.16, "낮음", 0.89],
    [3, 6, "check", "missing", null, null, null, "—", null],
    [3, 7, "high", "success", 53, 10, 0.73, "높음", 0.28],

    [4, 0, "medium", "success", 34, 4, 0.38, "보통", 0.63],
    [4, 1, "high", "stale", 61, 13, 0.76, "높음", 0.26],
    [4, 2, "low", "success", 26, 1, 0.14, "낮음", 0.91],
    [4, 3, "medium", "success", 39, 6, 0.45, "보통", 0.54],
    [4, 4, "critical", "success", 84, 20, 0.94, "매우 높음", 0.11],
    [4, 5, "high", "success", 56, 12, 0.7, "높음", 0.32],
    [4, 6, "low", "success", 24, 2, 0.13, "낮음", 0.85],
    [4, 7, "check", "missing", null, null, null, "—", null],

    [5, 0, "check", "empty", 0, 0, 0, "없음", 0],
    [5, 1, "low", "success", 21, 1, 0.11, "낮음", 0.92],
    [5, 2, "medium", "success", 32, 3, 0.37, "보통", 0.6],
    [5, 3, "high", "success", 50, 9, 0.67, "높음", 0.35],
    [5, 4, "medium", "stale", 41, 6, 0.47, "보통", 0.49],
    [5, 5, "critical", "success", 76, 17, 0.9, "매우 높음", 0.16],
    [5, 6, "high", "conflicting", 59, 12, 0.75, "높음", 0.25],
    [5, 7, "low", "success", 23, 1, 0.12, "낮음", 0.88],
  ]

  return presets.map(([row, col, gap, quality, completed, canceled, demandNorm, demandGrade, supply]) => {
    const id = `SJ-R${row}C${col}`
    const zoneNo = row * 8 + col + 1
    const ns = row < 2 ? "북쪽" : row < 4 ? "중앙" : "남쪽"
    const ew = col < 3 ? "서쪽" : col < 5 ? "중심" : "동쪽"
    const displayName = `송정 ${ns}·${ew} ${zoneNo}번 구역`
    const shortName = `${zoneNo}번`
    const chargingKnown = !["missing", "empty"].includes(quality) && gap !== "check"
    const rawCharging = chargingKnown ? (row + col) % 3 : null
    // 0은 “없음이 확인됨”이 아니라 원천 부재로 취급 → null
    const chargingCount = rawCharging === 0 ? null : rawCharging

    const facilities = {
      barrierFree: quality === "missing" || quality === "empty" ? null : (row * 2 + col) % 5,
      restroom: quality === "missing" || quality === "empty" ? null : (col + 1) % 4,
      parking: quality === "missing" || quality === "empty" ? null : row % 3,
      charging: chargingCount,
      elevator: quality === "missing" || quality === "empty" ? null : (row + col) % 2,
    }

    const nearest = {
      barrierFree: facilities.barrierFree == null ? null : 80 + ((row + col) % 7) * 25,
      restroom: facilities.restroom == null ? null : 60 + (col % 5) * 30,
      parking: facilities.parking == null ? null : 100 + (row % 4) * 40,
      charging: facilities.charging == null ? null : 120 + ((row * col) % 6) * 35,
      elevator: facilities.elevator == null ? null : 90 + (col % 4) * 20,
    }

    const gapIndex =
      gap === "low"
        ? 0.18 + (col % 3) * 0.03
        : gap === "medium"
          ? 0.4 + (row % 3) * 0.04
          : gap === "high"
            ? 0.65 + (col % 3) * 0.04
            : gap === "critical"
              ? 0.86 + (row % 2) * 0.05
              : null

    const confidence =
      quality === "success"
        ? 0.82 + (col % 4) * 0.04
        : quality === "stale"
          ? 0.55
          : quality === "conflicting"
            ? 0.48
            : quality === "error"
              ? 0.2
              : quality === "missing" || quality === "empty"
                ? null
                : 0.6

    const missingEvidence = []
    if (facilities.charging == null) missingEvidence.push("충전 시설 원천 데이터")
    if (facilities.restroom == null) missingEvidence.push("화장실 POI")
    if (quality === "stale") missingEvidence.push("최근 30일 운행 갱신")
    if (quality === "conflicting") missingEvidence.push("수요·공급 소스 불일치")
    if (quality === "error") missingEvidence.push("격자 집계 파이프라인 오류")

    return {
      id,
      displayName,
      shortName,
      row,
      col,
      regionId: "songjeong",
      regionLabel: "송정동",
      gridSizeM: 250,
      gapLevel: gap,
      dataQuality: quality,
      completedTrips: completed,
      canceledTrips: canceled,
      demandNormalized: demandNorm,
      demandGrade,
      facilitySupplyRange: supply,
      facilities,
      nearestFacilityM: nearest,
      accessibilityGapIndex: gapIndex,
      confidenceScore: confidence,
      missingEvidence,
      dataVersion: quality === "stale" ? "2026.06.01" : "2026.07.20",
      modelVersion: "gap-v0.3.2",
      wheelchairMix: {
        all: true,
        manual: (row + col) % 2 === 0,
        power: (row + col) % 2 === 1 || gap === "critical",
      },
      peakTime:
        col % 3 === 0 ? "morning" : col % 3 === 1 ? "afternoon" : "evening",
      updatedAt: quality === "stale" ? "2026-06-01T09:00:00+09:00" : "2026-07-20T18:30:00+09:00",
    }
  })
}

export const MAP_GRID_META = {
  regionId: "songjeong",
  regionLabel: "송정동",
  gridSizeM: 250,
  cols: 8,
  rows: 6,
  dataVersion: "2026.07.20",
  modelVersion: "gap-v0.3.2",
}

export const MAP_GRID_CELLS = buildCells()

export function getGapMeta(level) {
  return GAP_LEVELS[level] ?? GAP_LEVELS.check
}

export function filterGridCells(cells, filters) {
  return cells.filter((cell) => {
    if (filters.region && filters.region !== "all" && cell.regionId !== filters.region) {
      return false
    }
    if (filters.wheelchair && filters.wheelchair !== "all") {
      if (!cell.wheelchairMix?.[filters.wheelchair]) return false
    }
    if (filters.timeSlot && filters.timeSlot !== "all") {
      if (cell.peakTime !== filters.timeSlot) return false
    }
    // facility toggles: if a type is off, we still show cell but layer highlight uses active types
    return true
  })
}

export function cellMatchesFacilityLayers(cell, activeTypes) {
  if (!activeTypes?.length) return true
  return activeTypes.some((type) => {
    const count = cell.facilities?.[type]
    return count != null && count > 0
  })
}
