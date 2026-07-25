import { useDashboard } from "../state/DashboardContext"
import { num, FACILITY_KO } from "../lib/format"

/** F5 — 18 dongs sorted by gap rank; row click selects everywhere */
export default function RankingTable() {
  const { data, selectedDong, selectDong } = useDashboard()
  const rows = [...data.summary.dongs].sort((a, b) => a.gap_rank - b.gap_rank)

  return (
    <div className="overflow-y-auto">
      <table className="w-full text-[12px]">
        <thead className="sticky top-0 bg-white">
          <tr className="text-left text-[11px] text-[var(--ab-muted)] border-b border-[var(--ab-hairline-soft)]">
            <th className="px-4 py-2 font-medium">순위</th>
            <th className="py-2 font-medium">행정동</th>
            <th className="py-2 font-medium text-right">수요</th>
            <th className="py-2 font-medium text-right">시설</th>
            <th className="py-2 font-medium text-right">수요/시설</th>
            <th className="px-4 py-2 font-medium">우선 부족</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => {
            const selected = selectedDong === d.name
            const top3 = d.gap_rank <= 3
            return (
              <tr
                key={d.name}
                onClick={() => selectDong(d.name)}
                className={`cursor-pointer border-b border-[var(--ab-hairline-soft)] ${
                  selected ? "bg-[var(--ab-primary-soft)]/40" : "hover:bg-[var(--ab-soft)]"
                }`}
              >
                <td className="px-4 py-2">
                  <span
                    className={`dbv2-pill inline-flex h-5 w-5 items-center justify-center text-[11px] font-bold ${
                      top3 ? "bg-[var(--ab-primary)] text-white" : "bg-[var(--ab-strong)] text-[var(--ab-muted)]"
                    }`}
                  >
                    {d.gap_rank}
                  </span>
                </td>
                <td className="py-2 font-semibold text-[var(--ab-ink)]">{d.name}</td>
                <td className="py-2 text-right">{num(d.trips)}</td>
                <td className="py-2 text-right">{num(d.supply_total)}</td>
                <td className={`py-2 text-right font-semibold ${top3 ? "text-[var(--ab-primary-active)]" : ""}`}>
                  {d.trips_per_infra}
                </td>
                <td className="px-4 py-2 text-[11px] text-[var(--ab-muted)]">
                  {d.deficit_types.map((t) => FACILITY_KO[t]).join(" · ")}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
