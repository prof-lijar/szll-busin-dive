import { useDashboard } from "../state/DashboardContext"
import { GAP_RAMP, FACILITY_COLORS } from "../lib/colors"
import { FACILITY_KO, OVERLAY_KO } from "../lib/format"

/** bottom-left legend card: severity bins + active facility key */
export default function MapLegend() {
  const { overlay, layers, viewMode } = useDashboard()
  const activeTypes = Object.keys(layers).filter((k) => layers[k])

  return (
    <div className="dbv2-card absolute bottom-4 left-4 z-[500] px-3.5 py-3 shadow-lg bg-white/95">
      <div className="text-[11px] font-semibold text-[var(--ab-ink)] mb-1.5">
        {viewMode === "grid" ? "격자 수요 밀도" : OVERLAY_KO[overlay]}
      </div>
      <div className="flex items-center gap-0">
        {GAP_RAMP.map((c) => (
          <span key={c} className="inline-block w-7 h-2.5" style={{ background: c }} />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-[var(--ab-muted)] mt-0.5">
        <span>낮음</span>
        <span>높음(사각지대)</span>
      </div>
      {activeTypes.length > 0 && (
        <div className="mt-2 pt-2 border-t border-[var(--ab-hairline-soft)] space-y-1">
          {activeTypes.map((t) => (
            <div key={t} className="flex items-center gap-1.5 text-[11px] text-[var(--ab-body)]">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border border-white"
                style={{ background: FACILITY_COLORS[t] }}
              />
              {FACILITY_KO[t]}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
