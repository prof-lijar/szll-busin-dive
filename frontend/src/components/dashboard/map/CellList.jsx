import StatusBadge from "../../ui/StatusBadge"
import { getGapMeta } from "../../../data/mapGridMock"

export default function CellList({ cells, selectedId, onSelect }) {
  return (
    <section className="panel rounded-2xl p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-base font-bold">셀 목록</h3>
        <span className="font-num text-xs text-[var(--color-ink-soft)]">{cells.length}개</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-[11px] tracking-wide text-[var(--color-ink-soft)] uppercase">
              <th className="px-2 py-2 font-semibold">구역</th>
              <th className="px-2 py-2 font-semibold">격차</th>
              <th className="px-2 py-2 font-semibold">완료</th>
              <th className="px-2 py-2 font-semibold">취소</th>
              <th className="px-2 py-2 font-semibold">격차지수</th>
              <th className="px-2 py-2 font-semibold">품질</th>
            </tr>
          </thead>
          <tbody>
            {cells.map((cell) => {
              const selected = cell.id === selectedId
              const gap = getGapMeta(cell.gapLevel)
              return (
                <tr
                  key={cell.id}
                  onClick={() => onSelect(cell.id)}
                  className={`cursor-pointer border-b border-[var(--color-line)]/70 transition ${
                    selected ? "bg-[var(--color-sea-mist)]" : "hover:bg-white/70"
                  }`}
                >
                  <td className="px-2 py-2.5">
                    <span className="block text-sm font-semibold">{cell.displayName ?? cell.id}</span>
                    <span className="font-num text-[11px] text-[var(--color-ink-soft)]">{cell.id}</span>
                  </td>
                  <td className="px-2 py-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ backgroundColor: gap.color }} />
                      {gap.label}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 font-num">
                    {cell.completedTrips ?? "—"}
                  </td>
                  <td className="px-2 py-2.5 font-num">
                    {cell.canceledTrips ?? "—"}
                  </td>
                  <td className="px-2 py-2.5 font-num">
                    {cell.accessibilityGapIndex?.toFixed(2) ?? "—"}
                  </td>
                  <td className="px-2 py-2.5">
                    <StatusBadge status={cell.dataQuality} size="sm" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
