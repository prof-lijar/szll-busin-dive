import { CircleMarker, Tooltip } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { FACILITY_COLORS } from "../lib/colors"
import { FACILITY_KO } from "../lib/format"
import { Landmark, Accessibility, XCircle } from "lucide-react"

/** F2 — facility point layers, one color per type, toggled from LayerToggles */
export default function FacilityLayer() {
  const { data, layers } = useDashboard()

  const visible = data.facilities.features.filter((f) => layers[f.properties.type])
  const attractionsVisible = layers.attractions && data.attractions?.items

  return (
    <>
      {visible.map((f, i) => {
        const p = f.properties
        const [lon, lat] = f.geometry.coordinates
        return (
          <CircleMarker
            key={`${p.type}-${i}`}
            center={[lat, lon]}
            radius={p.type === "charging" ? 7 : 4.5}
            pathOptions={{
              fillColor: FACILITY_COLORS[p.type],
              fillOpacity: 0.85,
              color: "#ffffff",
              weight: 1.2,
            }}
          >
            <Tooltip>
              <strong>{p.name}</strong>
              <br />
              {FACILITY_KO[p.type]} · {p.dong}
            </Tooltip>
          </CircleMarker>
        )
      })}

      {attractionsVisible &&
        data.attractions.items.map((item) => {
          if (!item.lat || !item.lng) return null
          const displayTitle = item.title.replace(/\s*\([^)]*(?:한|영|중|일|간|번)[^)]*\)/g, "").trim()
          return (
            <CircleMarker
              key={`attraction-${item.id}`}
              center={[item.lat, item.lng]}
              radius={6.5}
              pathOptions={{
                fillColor: FACILITY_COLORS.attractions,
                fillOpacity: 0.9,
                color: "#ffffff",
                weight: 1.5,
              }}
            >
              <Tooltip sticky>
                <div className="max-w-[220px] p-0.5 space-y-1">
                  <div className="font-bold text-[13px] text-[var(--ab-ink)] flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-[#e61e50] shrink-0" /> {displayTitle}
                  </div>
                  <div className="text-[11px] text-[var(--ab-muted)]">
                    {item.district} · {item.place || item.address}
                  </div>
                  {item.subtitle && (
                    <div className="text-[10px] text-[var(--ab-body)] italic">
                      "{item.subtitle}"
                    </div>
                  )}
                  {item.accessibility?.raw ? (
                    <div className="border-t border-[var(--ab-hairline-soft)] pt-1.5 flex flex-wrap gap-1 max-w-[220px]">
                      {item.accessibility.raw.split(/,\s*/).filter(Boolean).map((feat, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[9px] text-[#00a699] font-bold px-1.5 py-0.5 rounded bg-[#00a699]/10 border border-[#00a699]/20"
                        >
                          <Accessibility className="w-3 h-3 text-[#00a699] shrink-0" />
                          <span>{feat}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#ff385c] font-medium border-t border-[var(--ab-hairline-soft)] pt-1 flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-[#ff385c] shrink-0" /> Not Available
                    </div>
                  )}
                </div>
              </Tooltip>
            </CircleMarker>
          )
        })}
    </>
  )
}
