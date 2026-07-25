import { CircleMarker, Tooltip } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { FACILITY_COLORS } from "../lib/colors"
import { FACILITY_KO } from "../lib/format"

/** F2 — facility point layers, one color per type, toggled from LayerToggles */
export default function FacilityLayer() {
  const { data, layers } = useDashboard()

  const visible = data.facilities.features.filter((f) => layers[f.properties.type])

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
    </>
  )
}
