import { useMemo } from "react"
import { Rectangle, Tooltip } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { makeBins, GAP_RAMP } from "../lib/colors"
import { num } from "../lib/format"

/**
 * F3 — demand density grid (~400m cells, privacy-suppressed >=3 trips).
 * Also serves as the F1 fallback: when no boundary geojson exists, cells are
 * colored by their dong's gap score instead of local trip density.
 */
export default function GridLayer() {
  const { data, dongByName, overlay } = useDashboard()
  const fallback = !data.boundaries // grid pseudo-choropleth mode

  const cells = data.grid.features

  const bins = useMemo(() => {
    const vals = fallback
      ? data.summary.dongs.map((d) => (overlay === "gap" ? d.gap_z : d.cancel_rate))
      : cells.map((f) => f.properties.trips)
    return makeBins(vals, GAP_RAMP)
  }, [cells, fallback, data, overlay])

  return (
    <>
      {cells.map((f) => {
        const p = f.properties
        const ring = f.geometry.coordinates[0]
        const bounds = [
          [ring[0][1], ring[0][0]],
          [ring[2][1], ring[2][0]],
        ]
        let v
        if (fallback) {
          const d = dongByName[p.dong]
          v = d ? (overlay === "gap" ? d.gap_z : d.cancel_rate) : 0
        } else {
          v = p.trips
        }
        return (
          <Rectangle
            key={p.id}
            bounds={bounds}
            pathOptions={{
              fillColor: bins.colorFor(v),
              fillOpacity: fallback ? 0.6 : 0.55,
              stroke: false,
            }}
          >
            <Tooltip sticky>
              {p.dong} · 수요 {num(p.trips)}건{p.wc_trips ? ` (휠체어 ${num(p.wc_trips)})` : ""}
            </Tooltip>
          </Rectangle>
        )
      })}
    </>
  )
}
