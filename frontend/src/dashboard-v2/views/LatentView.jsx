import { MapContainer, TileLayer } from "react-leaflet"
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  ReferenceLine,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts"
import { useDashboard } from "../state/DashboardContext"
import LatentChoroplethLayer from "../map/LatentChoroplethLayer"
import { GAP_RAMP } from "../lib/colors"
import { num, pct } from "../lib/format"

const CENTER = [35.19, 129.16]

/**
 * N1 — 숨은 수요 (Hidden Demand): files 08+09 vs expressed Duriball demand.
 * Finds dongs where many disabled/elderly residents generate few trips —
 * suppressed demand, not absent demand.
 */
export default function LatentView() {
  const { data, dongByName, selectedDong, selectDong } = useDashboard()
  const dongs = data.summary.dongs
  const sel = selectedDong ? dongByName[selectedDong] : null
  const ranked = [...dongs].sort((a, b) => a.latent_rank - b.latent_rank)

  return (
    <>
      <main className="relative flex-1 min-w-0 p-3">
        <div className="relative h-full w-full">
          <MapContainer center={CENTER} zoom={13} className="h-full w-full" preferCanvas>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LatentChoroplethLayer />
          </MapContainer>
          {/* legend */}
          <div className="dbv2-card absolute bottom-4 left-4 z-[500] px-3.5 py-3 shadow-lg bg-white/95">
            <div className="text-[11px] font-semibold text-[var(--ab-ink)] mb-1.5">
              숨은수요지수 (장애·고령 인구 대비 미발현 수요)
            </div>
            <div className="flex items-center gap-0">
              {GAP_RAMP.map((c) => (
                <span key={c} className="inline-block w-7 h-2.5" style={{ background: c }} />
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-[var(--ab-muted)] mt-0.5">
              <span>발현됨</span>
              <span>숨어 있음</span>
            </div>
          </div>
          {/* caveat chip */}
          <div className="absolute top-4 left-4 z-[500] dbv2-pill bg-white/95 border border-[var(--ab-hairline)] px-3 py-1.5 text-[11px] text-[var(--ab-muted)] shadow-sm">
            ⓘ 이동수요는 목적지 기준 — 1인당 발현율은 근사치입니다
          </div>
        </div>
      </main>

      <aside className="flex h-full w-[400px] shrink-0 flex-col border-l border-[var(--ab-hairline-soft)] bg-white overflow-y-auto">
        <div className="px-5 py-4 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ab-ink)]">
              데이터에 없는 사람들을 찾습니다
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--ab-muted)]">
              두리발 데이터는 이미 이동하는 사람만 보여줍니다. 장애인 66.8%는 외출 자체를
              포기합니다 — 등록장애인·고령인구 대비 이동이 적은 동네가 진짜 사각지대입니다.
            </p>
          </div>

          {/* selected dong summary */}
          {sel ? (
            <div className="dbv2-card bg-[var(--ab-soft)] border-0 px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="text-[18px] font-semibold">{sel.name}</span>
                <span className="dbv2-pill bg-[var(--ab-primary)] px-2 py-0.5 text-[11px] font-bold text-white">
                  숨은수요 {sel.latent_rank}위
                </span>
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--ab-body)]">
                {sel.latent_summary_ko}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                {[
                  ["등록장애인", num(sel.disabled), `심한장애 ${num(sel.disabled_severe)}`],
                  ["1천명당", sel.disabled_per_1k, `65+ ${pct(sel.elderly_share)}`],
                  ["1인당 이동", `${sel.demand_rate}건`, "연간 휠체어"],
                ].map(([l, v, s]) => (
                  <div key={l} className="dbv2-card px-1.5 py-2">
                    <div className="text-[9px] text-[var(--ab-muted)]">{l}</div>
                    <div className="text-[14px] font-bold text-[var(--ab-ink)]">{v}</div>
                    <div className="text-[9px] text-[var(--ab-muted-soft)]">{s}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="dbv2-card px-4 py-3 text-[12px] text-[var(--ab-muted)]">
              지도 또는 아래 산점도에서 동을 선택하세요.
            </div>
          )}

          {/* scatter: demand_rate vs disabled_per_1k */}
          <div>
            <h3 className="text-[13px] font-semibold mb-0.5">
              장애인 밀도 vs 수요 발현율
            </h3>
            <p className="text-[11px] text-[var(--ab-muted)] mb-1">
              좌상단 = 장애인은 많은데 이동은 적은 곳 — 숨은 수요
            </p>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 14, right: 16, bottom: 4, left: -10 }}>
                  <XAxis
                    type="number"
                    dataKey="x"
                    name="발현율"
                    tickLine={false}
                    fontSize={10}
                    stroke="#929292"
                    label={{ value: "장애인 1인당 이동(건/년)", position: "insideBottomRight", fontSize: 9, fill: "#6a6a6a" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="장애인/1천명"
                    tickLine={false}
                    fontSize={10}
                    stroke="#929292"
                    width={38}
                  />
                  <ZAxis type="number" dataKey="z" range={[40, 300]} />
                  <ReferenceLine x={median(dongs.map((d) => d.demand_rate))} stroke="#dddddd" strokeDasharray="4 4" />
                  <ReferenceLine y={median(dongs.map((d) => d.disabled_per_1k))} stroke="#dddddd" strokeDasharray="4 4" />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{ borderRadius: 8, border: "1px solid #ebebeb", fontSize: 12 }}
                    formatter={(v, n) => [n === "장애인/1천명" ? `${v}명` : `${v}건`, n]}
                    labelFormatter={() => ""}
                  />
                  <Scatter
                    data={dongs.map((d) => ({
                      name: d.name,
                      x: d.demand_rate,
                      y: d.disabled_per_1k,
                      z: d.population,
                      latent_rank: d.latent_rank,
                    }))}
                    onClick={(p) => p && selectDong(p.name)}
                  >
                    <LabelList dataKey="name" position="top" fontSize={9} fill="#3f3f3f" />
                    {dongs.map((d) => (
                      <Cell
                        key={d.name}
                        fill={d.latent_rank <= 4 ? "#ff385c" : "#c9c9c9"}
                        stroke={selectedDong === d.name ? "#222222" : "#ffffff"}
                        strokeWidth={selectedDong === d.name ? 2 : 1}
                        cursor="pointer"
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* latent ranking */}
          <div>
            <h3 className="text-[13px] font-semibold mb-1.5">숨은수요 랭킹</h3>
            <div className="space-y-1">
              {ranked.slice(0, 10).map((d) => (
                <button
                  key={d.name}
                  onClick={() => selectDong(d.name)}
                  className={`flex w-full items-center gap-2 rounded-[var(--ab-r-sm)] px-2.5 py-1.5 text-left text-[12px] ${
                    selectedDong === d.name
                      ? "bg-[var(--ab-primary-soft)]/40"
                      : "hover:bg-[var(--ab-soft)]"
                  }`}
                >
                  <span
                    className={`dbv2-pill inline-flex h-5 w-5 shrink-0 items-center justify-center text-[11px] font-bold ${
                      d.latent_rank <= 3
                        ? "bg-[var(--ab-primary)] text-white"
                        : "bg-[var(--ab-strong)] text-[var(--ab-muted)]"
                    }`}
                  >
                    {d.latent_rank}
                  </span>
                  <span className="font-semibold text-[var(--ab-ink)]">{d.name}</span>
                  <span className="ml-auto text-[11px] text-[var(--ab-muted)]">
                    장애인 {num(d.disabled)}명 · 이동 {d.demand_rate}건/인
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

function median(arr) {
  const s = [...arr].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
