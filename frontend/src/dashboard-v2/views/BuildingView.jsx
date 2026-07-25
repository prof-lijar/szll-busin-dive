import { useDashboard } from "../state/DashboardContext"
import { num, pct } from "../lib/format"

const USE_COLORS = {
  단독주택: "#428bff",
  공동주택: "#460479",
  근린생활: "#00a699",
  노유자시설: "#ff385c", // elderly/childcare facilities without elevators — the alarm
  기타: "#c9c9c9",
}
const USE_ORDER = ["공동주택", "근린생활", "노유자시설", "단독주택", "기타"]

/**
 * N2 — 건물 접근성 (Vertical Access): file 11 건축물대장.
 * The building stock itself as barrier: multi-floor buildings without elevators.
 * No coordinates in the ledger → honest 법정동 bars, not a fake choropleth.
 */
export default function BuildingView() {
  const { data } = useDashboard()
  const ba = data.building

  if (!ba) {
    return (
      <main className="flex flex-1 items-center justify-center text-[13px] text-[var(--ab-muted)]">
        building_access.json 없음 — scripts/analysis/build_dashboard_data.py를 실행하세요.
      </main>
    )
  }

  const maxNoElev = Math.max(...ba.bdongs.map((b) => b.no_elev))

  return (
    <main className="flex-1 min-w-0 overflow-y-auto p-6">
      <div className="mx-auto max-w-[980px] space-y-5">
        {/* headline */}
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.3px] text-[var(--ab-ink)]">
            승강기 없는 3층 이상 건물 — 도시의 수직 장벽
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ab-muted)] leading-relaxed">
            편의시설 수는 공공 인프라만 봅니다. 건축물대장(표제부 22,806동)으로 건물 자체를
            보면: 휠체어로 2층 위는 존재하지 않는 도시가 드러납니다.
            <span className="ml-2 dbv2-pill inline-block bg-[var(--ab-strong)] px-2 py-0.5 text-[10px] text-[var(--ab-muted)]">
              ⓘ 건축물대장에는 좌표가 없어 법정동 단위로 집계
            </span>
          </p>
        </div>

        {/* KPI band */}
        <div className="flex gap-3">
          {[
            ["3층 이상 주건축물", `${num(ba.meta.total_multi)}동`, "해운대구 전체", false],
            ["승강기 없음", `${num(ba.meta.total_noelev)}동`, "9,206개의 수직 장벽", true],
            ["비율", pct(ba.meta.pct / 100, 1), "3층+ 건물 중", true],
            ["노유자시설", `${num(ba.meta.noelev_nursing)}곳`, "어르신·아동 시설도 승강기 없음", true],
          ].map(([label, value, sub, accent]) => (
            <div key={label} className="dbv2-card flex-1 px-5 py-3.5">
              <div className="text-[11px] font-medium text-[var(--ab-muted)]">{label}</div>
              <div
                className={`text-[28px] font-bold leading-tight tracking-[-0.5px] ${
                  accent ? "text-[var(--ab-primary)]" : "text-[var(--ab-ink)]"
                }`}
              >
                {value}
              </div>
              <div className="text-[11px] text-[var(--ab-muted-soft)]">{sub}</div>
            </div>
          ))}
        </div>

        {/* per-법정동 bars */}
        <div className="dbv2-card px-5 py-4">
          <h3 className="text-[14px] font-semibold mb-1">법정동별 승강기 없는 3층+ 건물</h3>
          <p className="text-[11px] text-[var(--ab-muted)] mb-3">
            막대 = 승강기 없는 동수 · 빨간 비율 = 해당 법정동의 3층+ 건물 중 비중
          </p>
          <div className="space-y-2.5">
            {ba.bdongs.map((b) => {
              const covered = ba.hjd_map[b.name]?.join("·")
              return (
                <div key={b.name} className="flex items-center gap-3">
                  <div className="w-[72px] shrink-0">
                    <div className="text-[13px] font-semibold text-[var(--ab-ink)]">{b.name}</div>
                    {covered && (
                      <div className="text-[9px] text-[var(--ab-muted-soft)] truncate" title={covered}>
                        {covered}
                      </div>
                    )}
                  </div>
                  <div className="relative h-6 flex-1 rounded-full bg-[var(--ab-strong)] overflow-hidden">
                    <div
                      className="flex h-full items-center rounded-full pl-2.5"
                      style={{
                        width: `${Math.max((b.no_elev / maxNoElev) * 100, 8)}%`,
                        background: b.pct >= 90 ? "#ff385c" : b.pct >= 70 ? "#ff8ba0" : "#ffd1da",
                      }}
                    >
                      <span className="text-[11px] font-bold text-white drop-shadow-sm">
                        {num(b.no_elev)}동
                      </span>
                    </div>
                  </div>
                  <span
                    className={`w-14 shrink-0 text-right text-[13px] font-bold ${
                      b.pct >= 90 ? "text-[var(--ab-primary-active)]" : "text-[var(--ab-body)]"
                    }`}
                  >
                    {b.pct}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* use breakdown */}
          <div className="dbv2-card px-5 py-4">
            <h3 className="text-[14px] font-semibold mb-3">승강기 없는 건물의 용도</h3>
            {(() => {
              const totals = {}
              for (const b of ba.bdongs) {
                for (const [u, c] of Object.entries(b.uses)) totals[u] = (totals[u] || 0) + c
              }
              const sum = Object.values(totals).reduce((a, v) => a + v, 0)
              return (
                <>
                  <div className="flex h-5 w-full overflow-hidden rounded-full">
                    {USE_ORDER.filter((u) => totals[u]).map((u) => (
                      <div
                        key={u}
                        style={{ width: `${(100 * totals[u]) / sum}%`, background: USE_COLORS[u] }}
                        title={`${u} ${num(totals[u])}동`}
                      />
                    ))}
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {USE_ORDER.filter((u) => totals[u]).map((u) => (
                      <div key={u} className="flex items-center gap-2 text-[12px]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: USE_COLORS[u] }} />
                        <span className="text-[var(--ab-body)]">{u}</span>
                        <span className="ml-auto font-semibold text-[var(--ab-ink)]">
                          {num(totals[u])}동
                        </span>
                        <span className="w-10 text-right text-[11px] text-[var(--ab-muted)]">
                          {pct(totals[u] / sum)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )
            })()}
          </div>

          {/* narrative cross-link */}
          <div className="space-y-4">
            <div className="dbv2-card border-[var(--ab-primary-soft)] bg-[#fff8f9] px-5 py-4">
              <h3 className="text-[14px] font-semibold text-[var(--ab-primary-active)] mb-1.5">
                사각지대 지도와 겹칩니다
              </h3>
              <p className="text-[12px] leading-relaxed text-[var(--ab-body)]">
                승강기 없는 비율 1·2위 <strong>반송동(97.7%)·반여동(94.7%)</strong>은 행정동
                기준 반송1·2동, 반여1–4동 — 갭 지도의 사각지대 벨트, 그리고 숨은수요 랭킹
                1–4위와 정확히 같은 지역입니다. 세 데이터가 서로 다른 방법으로 같은 동네를
                가리킵니다.
              </p>
            </div>
            <div className="dbv2-card px-5 py-4">
              <h3 className="text-[14px] font-semibold mb-1.5">정책 제안으로 연결</h3>
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-[var(--ab-body)] list-disc pl-4">
                <li>
                  <strong>노유자시설 {num(ba.meta.noelev_nursing)}곳</strong> 우선 승강기·경사로
                  지원 — 이용자가 고령·장애인인 시설부터
                </li>
                <li>
                  공동주택 승강기 설치 지원사업 대상지 선정 근거 (반송·반여 우선)
                </li>
                <li>
                  1층 점포 무장애 전환이 유일한 대안인 지역 → 윌체어 조사 우선순위와 연동
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
