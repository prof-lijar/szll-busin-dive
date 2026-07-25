import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { num } from "../lib/format"

const PEAKS = new Set([10, 11, 14, 15])

/** F6 — hourly demand bars; medical-trip peaks highlighted in primary red */
export default function HourlyChart({ series, height = 140 }) {
  const rows = series.map((v, h) => ({ h, v }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
        <XAxis
          dataKey="h"
          tickFormatter={(h) => (h % 6 === 0 ? `${h}시` : "")}
          tickLine={false}
          axisLine={{ stroke: "#ebebeb" }}
          fontSize={10}
          stroke="#929292"
          interval={0}
        />
        <YAxis tickLine={false} axisLine={false} fontSize={10} stroke="#929292" width={40} />
        <Tooltip
          formatter={(v) => [`${num(v)}건`, "수요"]}
          labelFormatter={(h) => `${h}:00–${h}:59`}
          contentStyle={{ borderRadius: 8, border: "1px solid #ebebeb", fontSize: 12 }}
        />
        <Bar dataKey="v" radius={[3, 3, 0, 0]}>
          {rows.map((r) => (
            <Cell key={r.h} fill={PEAKS.has(r.h) ? "#ff385c" : "#dddddd"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
