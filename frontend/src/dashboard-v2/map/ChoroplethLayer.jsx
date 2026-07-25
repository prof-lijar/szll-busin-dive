import { useMemo } from "react"
import { GeoJSON } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { makeBins } from "../lib/colors"
import { num, pct } from "../lib/format"

/** F1 + F7 — dong choropleth styled by gap_z (외출완성지수) or cancel_rate */
export default function ChoroplethLayer() {
  const { data, dongByName, selectedDong, selectDong, overlay } = useDashboard()
  const boundaries = data.boundaries

  const bins = useMemo(() => {
    const vals = data.summary.dongs.map((d) => (overlay === "gap" ? d.gap_z : d.cancel_rate))
    return makeBins(vals)
  }, [data, overlay])

  if (!boundaries) return null

  const style = (feature) => {
    const d = dongByName[feature.properties.name]
    if (!d) return { fillOpacity: 0, weight: 0 }
    const v = overlay === "gap" ? d.gap_z : d.cancel_rate
    const selected = selectedDong === d.name
    return {
      fillColor: bins.colorFor(v),
      fillOpacity: 0.62,
      color: selected ? "#222222" : "#ffffff",
      weight: selected ? 2.5 : 1.2,
    }
  }

  const onEachFeature = (feature, layer) => {
    const d = dongByName[feature.properties.name]
    if (!d) return
    layer.bindTooltip(
      `<strong>${d.name}</strong><br/>수요 ${num(d.trips)}건 · 시설 ${num(d.supply_total)}개<br/>` +
        (overlay === "gap"
          ? `시설 1개당 ${d.trips_per_infra}건`
          : `취소율 ${pct(d.cancel_rate, 1)}`),
      { sticky: true },
    )
    layer.on("click", () => selectDong(d.name))
  }

  return (
    <GeoJSON
      key={`${overlay}-${selectedDong ?? "none"}`} // force restyle on mode/selection change
      data={boundaries}
      style={style}
      onEachFeature={onEachFeature}
    />
  )
}
