import { useDashboard } from "../state/DashboardContext"
import { FACILITY_COLORS } from "../lib/colors"
import { FACILITY_KO, num } from "../lib/format"

/** F2 — facility layer pill chips (float over map, top-left) */
export default function LayerToggles() {
  const { data, layers, toggleLayer } = useDashboard()

  const counts = {}
  for (const f of data.facilities.features) {
    counts[f.properties.type] = (counts[f.properties.type] || 0) + 1
  }
  if (data.attractions?.items) {
    counts.attractions = data.attractions.total_count || data.attractions.items.length
  }

  return (
    <div className="absolute top-4 left-4 z-[500] flex flex-wrap gap-1.5 max-w-[70%]">
      {Object.keys(FACILITY_KO).map((t) => {
        const on = layers[t]
        return (
          <button
            key={t}
            onClick={() => toggleLayer(t)}
            className={`dbv2-pill flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border shadow-sm ${
              on
                ? "bg-[var(--ab-ink)] text-white border-[var(--ab-ink)]"
                : "bg-white/95 text-[var(--ab-body)] border-[var(--ab-hairline)] hover:border-[var(--ab-ink)]"
            }`}
          >
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: FACILITY_COLORS[t] }}
            />
            {FACILITY_KO[t]}
            <span className={on ? "text-white/70" : "text-[var(--ab-muted-soft)]"}>
              {num(counts[t] || 0)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
