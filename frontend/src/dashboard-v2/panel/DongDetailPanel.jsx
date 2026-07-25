import { useDashboard } from "../state/DashboardContext"
import HourlyChart from "../charts/HourlyChart"
import DeficitBars from "../charts/DeficitBars"
import { QUADRANT_COLORS } from "../lib/colors"
import { num, pct, QUADRANT_KO } from "../lib/format"

/** F4 — selected dong detail: summary sentence, the big number, stats, deficits, hourly */
export default function DongDetailPanel() {
  const { data, dongByName, selectedDong } = useDashboard()
  const d = selectedDong ? dongByName[selectedDong] : null

  if (!d) {
    return (
      <div className="px-5 py-10 text-center text-[13px] text-[var(--ab-muted)]">
        지도에서 행정동을 클릭하거나
        <br />
        랭킹에서 선택하세요.
      </div>
    )
  }

  return (
    <div className="px-5 py-4 space-y-4 overflow-y-auto">
      <div className="flex items-center gap-2">
        <h2 className="text-[22px] font-semibold tracking-[-0.4px]">{d.name}</h2>
        <span
          className="dbv2-pill px-2 py-0.5 text-[11px] font-semibold text-white"
          style={{ background: QUADRANT_COLORS[d.quadrant] }}
        >
          {QUADRANT_KO[d.quadrant]}
        </span>
      </div>

      {/* the one loud number moment */}
      <div className="dbv2-card bg-[var(--ab-soft)] border-0 px-4 py-3">
        <div className="text-[11px] text-[var(--ab-muted)]">편의시설 1개당 이동수요</div>
        <div className="text-[52px] font-bold leading-none tracking-[-1px] text-[var(--ab-primary)]">
          {d.trips_per_infra}
          <span className="text-[16px] font-medium text-[var(--ab-muted)] ml-1">건</span>
        </div>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--ab-body)]">{d.summary_ko}</p>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["이동수요", `${num(d.trips)}건`, `수요 ${d.demand_rank}위`],
          ["휠체어", pct(d.wc_share), `${num(d.wc_trips)}건`],
          ["취소율", pct(d.cancel_rate, 1), `${num(d.cancelled)}건`],
          ["편의시설", `${num(d.supply_total)}개`, `갭 ${d.gap_rank}위`],
          ["음식점", `${num(d.restaurants)}곳`, "상권 기준"],
          ["무장애 정보", pct(d.bf_coverage, 1), `${d.facilities.bf_store}곳 확인`],
          ["등록장애인", `${num(d.disabled)}명`, `1천명당 ${d.disabled_per_1k}명`],
          ["65세 이상", pct(d.elderly_share), `주민 ${num(d.population)}명 중`],
          ["숨은수요", `${d.latent_rank}위`, `1인당 ${d.demand_rate}건/년`],
        ].map(([label, value, sub]) => (
          <div key={label} className="dbv2-card px-2 py-2.5">
            <div className="text-[10px] text-[var(--ab-muted)]">{label}</div>
            <div className="text-[15px] font-semibold text-[var(--ab-ink)]">{value}</div>
            <div className="text-[10px] text-[var(--ab-muted-soft)]">{sub}</div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-[13px] font-semibold mb-2">시설 유형별 보유 현황</h3>
        <DeficitBars dong={d} allDongs={data.summary.dongs} />
      </div>

      <div>
        <h3 className="text-[13px] font-semibold mb-1">시간대별 수요</h3>
        <HourlyChart series={data.hourly.dongs[d.name] ?? data.hourly.all} />
      </div>
    </div>
  )
}
