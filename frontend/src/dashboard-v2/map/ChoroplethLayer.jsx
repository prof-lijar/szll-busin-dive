import { useMemo } from "react"
import { GeoJSON } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import { makeBins } from "../lib/colors"
import { num, pct } from "../lib/format"

/** F1 + F7 — dong choropleth styled by gap_z (외출완성지수) or cancel_rate */
export default function ChoroplethLayer() {
  const { data, dongByName, selectedDong, selectDong, overlay } = useDashboard()
  const boundaries = data.boundaries

  const isGap = typeof overlay === "object" ? !!overlay.gap : overlay === "gap"
  const isCancel = typeof overlay === "object" ? !!overlay.cancel : overlay === "cancel"

  const { minGap, maxGap, minCancel, maxCancel } = useMemo(() => {
    const dongs = data.summary.dongs
    const gapVals = dongs.map((d) => d.gap_z)
    const cancelVals = dongs.map((d) => d.cancel_rate)
    return {
      minGap: Math.min(...gapVals),
      maxGap: Math.max(...gapVals),
      minCancel: Math.min(...cancelVals),
      maxCancel: Math.max(...cancelVals),
    }
  }, [data])

  const getValue = (d) => {
    if (isGap && isCancel) {
      const normGap = (d.gap_z - minGap) / (maxGap - minGap || 1)
      const normCancel = (d.cancel_rate - minCancel) / (maxCancel - minCancel || 1)
      return (normGap + normCancel) / 2
    }
    if (isGap) return d.gap_z
    if (isCancel) return d.cancel_rate
    return 0
  }

  const bins = useMemo(() => {
    const vals = data.summary.dongs.map(getValue)
    return makeBins(vals)
  }, [data, isGap, isCancel, minGap, maxGap, minCancel, maxCancel])

  if (!boundaries) return null

  const style = (feature) => {
    const d = dongByName[feature.properties.name]
    if (!d) return { fillOpacity: 0, weight: 0 }
    const v = getValue(d)
    const selected = selectedDong === d.name
    return {
      fillColor: isGap || isCancel ? bins.colorFor(v) : "#e0e0e0",
      fillOpacity: isGap || isCancel ? 0.62 : 0.25,
      color: selected ? "#222222" : "#ffffff",
      weight: selected ? 2.5 : 1.2,
    }
  }

  const onEachFeature = (feature, layer) => {
    const d = dongByName[feature.properties.name]
    if (!d) return
    let metricText = ""
    if (isGap && isCancel) {
      metricText = `갭 지수: 1개당 ${d.trips_per_infra}건<br/>취소율: ${pct(d.cancel_rate, 1)} (${num(d.cancelled)}건)`
    } else if (isGap) {
      metricText = `시설 1개당 ${d.trips_per_infra}건`
    } else if (isCancel) {
      metricText = `취소율 ${pct(d.cancel_rate, 1)}`
    } else {
      metricText = `(지표 미선택)`
    }

    layer.bindTooltip(
      `<strong>${d.name}</strong><br/>수요 ${num(d.trips)}건 · 시설 ${num(d.supply_total)}개<br/>${metricText}`,
      { sticky: true },
    )
    layer.on("click", () => selectDong(d.name))
  }

  return (
    <GeoJSON
      key={`G${isGap ? 1 : 0}-C${isCancel ? 1 : 0}-${selectedDong ?? "none"}`}
      data={boundaries}
      style={style}
      onEachFeature={onEachFeature}
    />
  )
}
