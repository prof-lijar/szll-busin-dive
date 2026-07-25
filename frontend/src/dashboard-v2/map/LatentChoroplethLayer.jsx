import { useMemo } from "react"
import { GeoJSON } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { makeBins } from "../lib/colors"
import { num, pct } from "../lib/format"

/** N1 — dong choropleth styled by 숨은수요지수 (latent_z) */
export default function LatentChoroplethLayer() {
  const { data, dongByName, selectedDong, selectDong } = useDashboard()
  const boundaries = data.boundaries

  const bins = useMemo(
    () => makeBins(data.summary.dongs.map((d) => d.latent_z)),
    [data],
  )

  if (!boundaries) return null

  const style = (feature) => {
    const d = dongByName[feature.properties.name]
    if (!d) return { fillOpacity: 0, weight: 0 }
    const selected = selectedDong === d.name
    return {
      fillColor: bins.colorFor(d.latent_z),
      fillOpacity: 0.62,
      color: selected ? "#222222" : "#ffffff",
      weight: selected ? 2.5 : 1.2,
    }
  }

  const onEachFeature = (feature, layer) => {
    const d = dongByName[feature.properties.name]
    if (!d) return
    layer.bindTooltip(
      `<strong>${d.name}</strong> · 숨은수요 ${d.latent_rank}위<br/>` +
        `등록장애인 ${num(d.disabled)}명 (1천명당 ${d.disabled_per_1k}명)<br/>` +
        `65세 이상 ${pct(d.elderly_share)} · 장애인 1인당 이동 ${d.demand_rate}건/년`,
      { sticky: true },
    )
    layer.on("click", () => selectDong(d.name))
  }

  return (
    <GeoJSON
      key={`latent-${selectedDong ?? "none"}`}
      data={boundaries}
      style={style}
      onEachFeature={onEachFeature}
    />
  )
}
