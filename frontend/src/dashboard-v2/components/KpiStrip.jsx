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
  const { data, view } = useDashboard()
  const k = data.summary.meta.kpi
  const bm = data.building?.meta

  return (
    <div className="flex gap-3 px-6 py-3 border-t border-[var(--ab-hairline-soft)] bg-[var(--ab-soft)]">
      {view === "latent" ? (
        <>
          <Kpi label="등록장애인" value={`${num(k.total_disabled)}명`} sub="해운대구 (2025.12)" />
          <Kpi label="심한 장애" value={`${num(k.total_disabled_severe)}명`} sub={`전체의 ${pct(k.total_disabled_severe / k.total_disabled)}`} accent />
          <Kpi label="65세 이상 장애인" value={pct(k.disabled_65p_share)} sub="장애와 고령화의 중첩" />
          <Kpi label="65세 이상 인구" value={pct(k.elderly_share, 1)} sub={`주민 ${num(k.total_population)}명 중 (2026.03)`} accent />
        </>
      ) : view === "building" && bm ? (
        <>
          <Kpi label="3층 이상 주건축물" value={`${num(bm.total_multi)}동`} sub="건축물대장 표제부 기준" />
          <Kpi label="승강기 없음" value={`${num(bm.total_noelev)}동`} sub={`3층+ 건물의 ${pct(bm.pct / 100, 1)}`} accent />
          <Kpi label="반송·반여 벨트" value="94~98%" sub="사각지대 벨트와 동일 지역" accent />
          <Kpi label="승강기 없는 노유자시설" value={`${num(bm.noelev_nursing)}곳`} sub="어르신·아동 이용 시설" accent />
        </>
      ) : (
        <>
          <Kpi label="두리발 이동수요 (13개월)" value={`${num(k.total_trips)}건`} sub="취소 포함 — 취소도 수요다" />
          <Kpi label="휠체어 이용 비율" value={pct(k.wc_trip_share)} sub="수동+전동 휠체어 탑승" />
          <Kpi
            label="무장애가게 정보 커버리지"
            value={pct(k.bf_coverage_pct / 100, 1)}
            sub={`음식점 정보 공백 ${pct(1 - k.bf_coverage_pct / 100, 1)}`}
            accent
          />
          <Kpi label="휠체어 충전소" value={`${k.charging_stations}곳`} sub="해운대구 전체 — 8개 동은 0곳" accent />
        </>
      )}
    </div>
  )
}
