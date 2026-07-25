// ko-KR formatters + Korean labels

export const fmt = new Intl.NumberFormat("ko-KR")
export const num = (n) => fmt.format(Math.round(n))
export const pct = (x, digits = 0) => `${(x * 100).toFixed(digits)}%`

export const FACILITY_KO = {
  attractions: "관광지",
  toilet: "장애인 화장실",
  parking: "장애인 주차장",
  charging: "휠체어 충전소",
  elevator: "장애인용 승강기",
  bf_store: "무장애가게",
}

export const QUADRANT_KO = {
  P1: "1순위 · 고수요 저공급",
  P2: "고수요 고공급",
  P3: "저수요 저공급",
  P4: "저수요 고공급",
}

export const OVERLAY_KO = {
  gap: "외출완성지수(갭)",
  cancel: "취소율(미충족 수요)",
}
