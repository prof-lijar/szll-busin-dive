// Color ramps & palettes — all keyed off DESIGN-airbnb.md tokens.

// Gap-score choropleth ramp: canvas gray → primary red family (severity)
export const GAP_RAMP = ["#f2f2f2", "#ffd1da", "#ff8ba0", "#ff385c", "#c1102f"]

// Facility-type palette (map markers / chips). Primary red stays reserved for
// severity; types use the design system's secondary voltages.
export const FACILITY_COLORS = {
  attractions: "#e61e50", // tourist attractions - vibrant coral pink
  toilet: "#428bff", // legal-link blue
  parking: "#460479", // luxe purple
  elevator: "#92174d", // plus magenta
  charging: "#ffb400", // arches amber — scarce resource, must pop
  bf_store: "#00a699", // babu teal
}

export const QUADRANT_COLORS = {
  P1: "#ff385c", // 고수요·저공급 — 1순위
  P2: "#ffb400", // 고수요·고공급 — 유지
  P3: "#92174d", // 저수요·저공급 — 관찰
  P4: "#c9c9c9", // 저수요·고공급
}

// Quantile-ish binning over a sorted value list
export function makeBins(values, ramp = GAP_RAMP) {
  const sorted = [...values].sort((a, b) => a - b)
  const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]
  const cuts = [0.2, 0.4, 0.6, 0.8].map(q)
  return {
    cuts,
    colorFor(v) {
      let i = 0
      while (i < cuts.length && v > cuts[i]) i++
      return ramp[i]
    },
  }
}
