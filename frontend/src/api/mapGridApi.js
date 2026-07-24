/**
 * 접근성 사각지대 지도 데이터 연결 지점
 *
 * 지금: mock 반환
 * 나중: 백엔드 API로 교체 (엑셀은 보통 백에서 적재 후 API로 제공)
 *
 * 예상 엔드포인트 예:
 *   GET /api/v1/gap-map/cells?region=songjeong&from=...&to=...&wheelchair=...&timeSlot=...
 *   GET /api/v1/gap-map/cells/:id
 */

import {
  MAP_GRID_CELLS,
  MAP_GRID_META,
  filterGridCells,
} from "../data/mapGridMock"

const USE_MOCK = true
// const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ""

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/**
 * @param {{
 *   region?: string
 *   wheelchair?: string
 *   timeSlot?: string
 *   from?: string
 *   to?: string
 * }} query
 */
export async function fetchGapMapCells(query = {}) {
  if (USE_MOCK) {
    await delay(350)
    const cells = filterGridCells(MAP_GRID_CELLS, {
      region: query.region ?? "songjeong",
      wheelchair: query.wheelchair ?? "all",
      timeSlot: query.timeSlot ?? "all",
    })
    return {
      state: cells.length ? "success" : "empty",
      meta: {
        ...MAP_GRID_META,
        periodLabel: `${query.from ?? "2026-07-01"} ~ ${query.to ?? "2026-07-20"}`,
      },
      cells,
    }
  }

  // --- 백엔드 연결 시 이 블록 사용 ---
  // const params = new URLSearchParams(query)
  // const res = await fetch(`${API_BASE}/api/v1/gap-map/cells?${params}`)
  // if (!res.ok) throw new Error("gap-map fetch failed")
  // return res.json()
  throw new Error("API mode is not enabled yet")
}

export async function fetchGapMapCellById(id) {
  if (USE_MOCK) {
    await delay(120)
    const cell = MAP_GRID_CELLS.find((c) => c.id === id) ?? null
    return { state: cell ? "success" : "empty", cell }
  }

  // const res = await fetch(`${API_BASE}/api/v1/gap-map/cells/${id}`)
  // if (!res.ok) throw new Error("gap-map cell fetch failed")
  // return res.json()
  throw new Error("API mode is not enabled yet")
}

/** 현장 검증 요청 — 백 연동 전엔 로컬 ack만 */
export async function requestFieldVerification(cellId, payload = {}) {
  if (USE_MOCK) {
    await delay(200)
    return { ok: true, cellId, queued: true, payload }
  }

  // const res = await fetch(`${API_BASE}/api/v1/verifications`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ cellId, ...payload }),
  // })
  // if (!res.ok) throw new Error("verification request failed")
  // return res.json()
  throw new Error("API mode is not enabled yet")
}
