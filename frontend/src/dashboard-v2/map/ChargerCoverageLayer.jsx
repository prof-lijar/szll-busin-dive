import { Circle, Rectangle, Tooltip } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { num } from "../lib/format"

/**
 * F9 — wheelchair-charger dead zones: 500m coverage circles around the 16
 * stations + outlines on high-demand grid cells outside every radius.
 */
export default function ChargerCoverageLayer() {
  const { data } = useDashboard()
  const radius = data.summary.meta.charger_radius_m ?? 500

  const chargers = data.facilities.features.filter((f) => f.properties.type === "charging")

  // uncovered cells worth flagging: beyond radius AND meaningful wheelchair demand
  const uncovered = data.grid.features.filter(
    (f) => f.properties.nearest_charger_m > radius && f.properties.wc_trips >= 20,
  )

  return (
    <>
      {chargers.map((f, i) => {
        const [lon, lat] = f.geometry.coordinates
        return (
          <Circle
            key={`chg-${i}`}
            center={[lat, lon]}
            radius={radius}
            pathOptions={{ color: "#ffb400", weight: 1.5, fillColor: "#ffb400", fillOpacity: 0.12 }}
          >
            <Tooltip>
              <strong>{f.properties.name}</strong>
              <br />
              충전소 반경 {radius}m
            </Tooltip>
          </Circle>
        )
      })}
      {uncovered.map((f) => {
        const p = f.properties
        const ring = f.geometry.coordinates[0]
        const bounds = [
          [ring[0][1], ring[0][0]],
          [ring[2][1], ring[2][0]],
        ]
        return (
          <Rectangle
            key={`unc-${p.id}`}
            bounds={bounds}
            pathOptions={{ color: "#e00b41", weight: 2, dashArray: "4 3", fill: false }}
          >
            <Tooltip sticky>
              충전 사각지대 · {p.dong}
              <br />
              휠체어 수요 {num(p.wc_trips)}건 · 최근접 충전소 {num(p.nearest_charger_m)}m
            </Tooltip>
          </Rectangle>
        )
      })}
    </>
  )
}
