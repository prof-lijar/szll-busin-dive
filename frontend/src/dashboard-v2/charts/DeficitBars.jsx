import { FACILITY_COLORS } from "../lib/colors"
import { FACILITY_KO, num } from "../lib/format"

/**
 * Per-facility-type horizontal bars for the detail panel: this dong's count
 * vs the dong maximum, deficit types flagged.
 */
export default function DeficitBars({ dong, allDongs }) {
  const types = ["toilet", "parking", "charging", "elevator", "bf_store"]
  const max = {}
  for (const t of types) {
    max[t] = Math.max(...allDongs.map((d) => d.facilities[t]), 1)
  }

  return (
    <div className="space-y-2">
      {types.map((t) => {
        const v = dong.facilities[t]
        const isDeficit = dong.deficit_types.includes(t)
        return (
          <div key={t} className="flex items-center gap-2">
            <span className="w-[92px] shrink-0 text-[11px] text-[var(--ab-body)]">
              {FACILITY_KO[t]}
            </span>
            <div className="flex-1 h-3 rounded-full bg-[var(--ab-strong)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max((v / max[t]) * 100, v > 0 ? 4 : 0)}%`,
                  background: FACILITY_COLORS[t],
                  opacity: isDeficit ? 1 : 0.55,
                }}
              />
            </div>
            <span
              className={`w-10 shrink-0 text-right text-[11px] font-semibold ${
                isDeficit ? "text-[var(--ab-primary-active)]" : "text-[var(--ab-muted)]"
              }`}
            >
              {num(v)}
            </span>
            {isDeficit && (
              <span className="dbv2-pill shrink-0 bg-[var(--ab-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ab-primary-active)]">
                부족
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
