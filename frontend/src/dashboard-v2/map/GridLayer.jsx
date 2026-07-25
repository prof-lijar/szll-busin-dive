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

  const cells = data.grid.features

  const bins = useMemo(() => {
    const vals = fallback
      ? data.summary.dongs.map(getValue)
      : cells.map((f) => f.properties.trips)
    return makeBins(vals, GAP_RAMP)
  }, [cells, fallback, data, isGap, isCancel, minGap, maxGap, minCancel, maxCancel])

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
          v = d ? getValue(d) : 0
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
