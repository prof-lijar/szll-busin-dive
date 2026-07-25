import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ReferenceLine,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts"
import { useDashboard } from "../state/DashboardContext"
import { QUADRANT_COLORS } from "../lib/colors"
import { num, QUADRANT_KO } from "../lib/format"

/** F10 — 2×2 demand(supply-relative) matrix; P1 corner = 우선 개선 */
export default function MatrixView() {
  const { data, selectDong, selectedDong } = useDashboard()
  const dongs = data.summary.dongs
  const rows = dongs.map((d) => ({
    name: d.name,
    x: d.supply_total,
    y: d.wc_trips,
    quadrant: d.quadrant,
  }))
  const medX = median(dongs.map((d) => d.supply_total))
  const medY = median(dongs.map((d) => d.wc_trips))

  return (
    <div className="px-4 py-3 h-full flex flex-col">
      <p className="text-[11px] text-[var(--ab-muted)] px-1 mb-1">
        좌상단(수요↑ 공급↓)이 우선 개선 1순위입니다. 점을 클릭하면 상세로 이동합니다.
      </p>
      <div className="flex-1 min-h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 16, right: 20, bottom: 8, left: -6 }}>
            <XAxis
              type="number"
              dataKey="x"
              name="편의시설"
              tickLine={false}
              fontSize={10}
              stroke="#929292"
              label={{ value: "편의시설 (개)", position: "insideBottomRight", fontSize: 10, fill: "#6a6a6a" }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="휠체어 수요"
              tickLine={false}
              fontSize={10}
              stroke="#929292"
              label={{ value: "휠체어 수요 (건)", angle: -90, position: "insideLeft", fontSize: 10, fill: "#6a6a6a" }}
            />
            <ReferenceLine x={medX} stroke="#dddddd" strokeDasharray="4 4" />
            <ReferenceLine y={medY} stroke="#dddddd" strokeDasharray="4 4" />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              formatter={(v, n) => [num(v), n]}
              contentStyle={{ borderRadius: 8, border: "1px solid #ebebeb", fontSize: 12 }}
              labelFormatter={() => ""}
            />
            <Scatter data={rows} onClick={(p) => p && selectDong(p.name)}>
              <LabelList dataKey="name" position="top" fontSize={10} fill="#3f3f3f" />
              {rows.map((r) => (
                <Cell
                  key={r.name}
                  fill={QUADRANT_COLORS[r.quadrant]}
                  stroke={selectedDong === r.name ? "#222222" : "#ffffff"}
                  strokeWidth={selectedDong === r.name ? 2 : 1}
                  cursor="pointer"
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-2 border-t border-[var(--ab-hairline-soft)]">
        {Object.entries(QUADRANT_KO).map(([q, label]) => (
          <span key={q} className="flex items-center gap-1.5 text-[10px] text-[var(--ab-muted)]">
            <span className="h-2 w-2 rounded-full" style={{ background: QUADRANT_COLORS[q] }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

function median(arr) {
  const s = [...arr].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
