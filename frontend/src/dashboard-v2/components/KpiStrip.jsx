import { useDashboard } from "../state/DashboardContext"
import { num, pct } from "../lib/format"

function Kpi({ label, value, sub, accent }) {
  return (
    <div className="dbv2-card flex-1 px-5 py-3.5">
      <div className="text-[11px] font-medium text-[var(--ab-muted)]">{label}</div>
      <div
        className={`text-[26px] font-bold leading-tight tracking-[-0.5px] ${
          accent ? "text-[var(--ab-primary)]" : "text-[var(--ab-ink)]"
        }`}
      >
        {value}
      </div>
      <div className="text-[11px] text-[var(--ab-muted-soft)]">{sub}</div>
    </div>
  )
}

export default function KpiStrip() {
  const { data } = useDashboard()
  const k = data.summary.meta.kpi

  return (
    <div className="flex gap-3 px-6 py-3 border-t border-[var(--ab-hairline-soft)] bg-[var(--ab-soft)]">
      <Kpi label="두리발 이동수요 (13개월)" value={`${num(k.total_trips)}건`} sub="취소 포함 — 취소도 수요다" />
      <Kpi label="휠체어 이용 비율" value={pct(k.wc_trip_share)} sub="수동+전동 휠체어 탑승" />
      <Kpi
        label="무장애가게 정보 커버리지"
        value={pct(k.bf_coverage_pct / 100, 1)}
        sub={`음식점 정보 공백 ${pct(1 - k.bf_coverage_pct / 100, 1)}`}
        accent
      />
      <Kpi label="휠체어 충전소" value={`${k.charging_stations}곳`} sub="해운대구 전체 — 8개 동은 0곳" accent />
    </div>
  )
}
