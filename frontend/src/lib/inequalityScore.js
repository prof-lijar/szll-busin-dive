/** Inequality scoring: demand × nearest-facility distance */

export const CELL_SIZE_M = 500
export const DIST_CAP_M = 1500
/** Walking distance beyond which a destination is treated as a facility gap */
export const WALK_GAP_M = 350

/** Decision-first order: public-build types before commercial */
export const FACILITY_CATEGORIES = [
  { id: "toilet", apiCategory: "toilet", primary: true },
  { id: "parking", apiCategory: "parking", primary: true },
  { id: "elevator", apiCategory: "elevator", primary: true },
  { id: "store", apiCategory: "store", primary: false },
  { id: "restaurant", apiCategory: "restaurant", primary: false },
]

const EARTH_R_M = 6371000

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_R_M * Math.asin(Math.min(1, Math.sqrt(a)))
}

export function clamp01(n) {
  if (Number.isNaN(n) || n == null) return 0
  return Math.max(0, Math.min(1, n))
}

export function distNorm(nearestM, cap = DIST_CAP_M) {
  if (nearestM == null || !Number.isFinite(nearestM)) return 1
  return clamp01(Math.min(nearestM, cap) / cap)
}

export function filterInfrastructure(infra, category) {
  return (infra ?? []).filter((p) => {
    if (p.category !== category) return false
    if (p.is_barrier_free === false) return false
    return p.lat != null && p.lng != null
  })
}

export function filterTripsByRegion(trips, regionName) {
  if (!regionName || regionName === "all") return trips ?? []
  // 구역명(동) 또는 match 키워드 — destination_dong / address
  const zone = typeof regionName === "string" ? regionName.replace(/동$/, "") : regionName
  return (trips ?? []).filter((t) => {
    const hay = `${t.destination_dong ?? ""} ${t.destination_address ?? ""}`
    return hay.includes(regionName) || (zone && hay.includes(zone))
  })
}

export function filterInfraByRegion(infra, regionName) {
  if (!regionName || regionName === "all") return infra ?? []
  const zone = typeof regionName === "string" ? regionName.replace(/동$/, "") : regionName
  return (infra ?? []).filter((p) => {
    const hay = String(p.address ?? "")
    return hay.includes(regionName) || (zone && hay.includes(zone))
  })
}

export function nearestFacilityMeters(lat, lng, facilities) {
  return nearestFacility(lat, lng, facilities).meters
}

export function nearestFacility(lat, lng, facilities) {
  if (!facilities?.length) return { meters: DIST_CAP_M, facility: null }
  let best = Infinity
  let bestFacility = null
  for (const f of facilities) {
    const d = haversineMeters(lat, lng, f.lat, f.lng)
    if (d < best) {
      best = d
      bestFacility = f
    }
  }
  if (!Number.isFinite(best)) return { meters: DIST_CAP_M, facility: null }
  return { meters: best, facility: bestFacility }
}

export function scoreFromDemandAndDistance(demandNorm, nearestM) {
  const dNorm = clamp01(demandNorm)
  if (dNorm <= 0) return 0
  return clamp01(dNorm * distNorm(nearestM))
}

/** ~meters → degrees (approx at mid-lat) */
function metersToLatDelta(m) {
  return m / 111_320
}

function metersToLngDelta(m, lat) {
  return m / (111_320 * Math.cos((lat * Math.PI) / 180))
}

function dataBounds(trips, facilities) {
  const lats = []
  const lngs = []
  for (const t of trips ?? []) {
    if (t.dest_lat != null && t.dest_lng != null) {
      lats.push(t.dest_lat)
      lngs.push(t.dest_lng)
    }
  }
  for (const f of facilities ?? []) {
    if (f.lat != null && f.lng != null) {
      lats.push(f.lat)
      lngs.push(f.lng)
    }
  }
  if (!lats.length) return null
  const pad = 0.002
  return {
    minLat: Math.min(...lats) - pad,
    maxLat: Math.max(...lats) + pad,
    minLng: Math.min(...lngs) - pad,
    maxLng: Math.max(...lngs) + pad,
  }
}

/**
 * Build ~500m gradient cells over trip/facility bounds (map backdrop).
 */
export function buildInequalityLayers({
  trips,
  facilities,
  cellSizeM = CELL_SIZE_M,
  distCapM = DIST_CAP_M,
}) {
  const tripList = (trips ?? []).filter((t) => t.dest_lat != null && t.dest_lng != null)
  const bounds = dataBounds(tripList, facilities)
  if (!bounds || !tripList.length) {
    return { cells: [], heatPoints: [], bounds: null, maxDemand: 0 }
  }

  const midLat = (bounds.minLat + bounds.maxLat) / 2
  const dLat = metersToLatDelta(cellSizeM)
  const dLng = metersToLngDelta(cellSizeM, midLat)
  const cellMap = new Map()

  for (const t of tripList) {
    const ri = Math.floor((t.dest_lat - bounds.minLat) / dLat)
    const ci = Math.floor((t.dest_lng - bounds.minLng) / dLng)
    const key = `${ri}:${ci}`
    let cell = cellMap.get(key)
    if (!cell) {
      const south = bounds.minLat + ri * dLat
      const west = bounds.minLng + ci * dLng
      cell = {
        id: key,
        row: ri,
        col: ci,
        bounds: [
          [south, west],
          [south + dLat, west + dLng],
        ],
        center: [south + dLat / 2, west + dLng / 2],
        demandCount: 0,
      }
      cellMap.set(key, cell)
    }
    cell.demandCount += 1
  }

  let maxDemand = 0
  for (const cell of cellMap.values()) {
    if (cell.demandCount > maxDemand) maxDemand = cell.demandCount
  }

  const cells = []
  for (const cell of cellMap.values()) {
    const nearestM = nearestFacilityMeters(cell.center[0], cell.center[1], facilities)
    const demandNorm = maxDemand > 0 ? cell.demandCount / maxDemand : 0
    const score = scoreFromDemandAndDistance(demandNorm, nearestM)
    cells.push({ ...cell, nearestM, demandNorm, score })
  }

  const heatPoints = tripList.map((t) => {
    const nearestM = nearestFacilityMeters(t.dest_lat, t.dest_lng, facilities)
    const score = scoreFromDemandAndDistance(1, nearestM)
    return { lat: t.dest_lat, lng: t.dest_lng, intensity: score, nearestM, score }
  })

  return {
    cells,
    heatPoints,
    bounds: [
      [bounds.minLat, bounds.minLng],
      [bounds.maxLat, bounds.maxLng],
    ],
    maxDemand,
    distCapM,
  }
}

/**
 * Normalize Duribal destination addresses so apartment variants share one stem.
 */
export function normalizeDestinationStem(address) {
  let s = String(address ?? "")
  s = s.split("|")[0]
  s = s.replace(/ㅎ/g, "")
  s = s.replace(/부산광역시\s*/g, "")
  s = s.replace(/해운대구\s*/g, "")
  s = s.replace(/\s+\d+동.*$/u, "")
  s = s.replace(/송정\s*2\s*휴먼시아/g, "송정휴먼시아2단지")
  s = s.replace(/휴먼시아\s*2\s*단지/g, "휴먼시아2단지")
  s = s.replace(/아파트$/u, "")
  s = s.replace(/\s+/g, " ").trim()
  return s.slice(0, 40)
}

/**
 * Cluster trip destinations by address stem; split gap vs already-covered.
 */
export function buildDestinationAnalysis(
  trips,
  facilities,
  { facilityType, walkGapM = WALK_GAP_M, limit = 10 } = {},
) {
  const tripList = (trips ?? []).filter((t) => t.dest_lat != null && t.dest_lng != null)
  const clusters = new Map()

  for (const t of tripList) {
    const stem =
      normalizeDestinationStem(t.destination_address) ||
      String(t.destination_dong ?? "").trim() ||
      "unknown"
    let c = clusters.get(stem)
    if (!c) {
      c = { stem, n: 0, latSum: 0, lngSum: 0 }
      clusters.set(stem, c)
    }
    c.n += 1
    c.latSum += t.dest_lat
    c.lngSum += t.dest_lng
  }

  const maxN = Math.max(0, ...[...clusters.values()].map((c) => c.n))
  const rows = []

  for (const c of clusters.values()) {
    const lat = c.latSum / c.n
    const lng = c.lngSum / c.n
    const { meters, facility } = nearestFacility(lat, lng, facilities)
    const demandNorm = maxN > 0 ? c.n / maxN : 0
    const score = scoreFromDemandAndDistance(demandNorm, meters)
    rows.push({
      id: c.stem,
      placeName: c.stem,
      facilityType,
      demandCount: c.n,
      nearestM: meters,
      nearestName: facility?.facility_name ?? null,
      nearestFacility: facility,
      score,
      center: [lat, lng],
      isGap: meters > walkGapM,
    })
  }

  const byPriority = (a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return b.demandCount - a.demandCount
  }

  const gaps = rows.filter((r) => r.isGap).sort(byPriority).slice(0, limit)
  const covered = rows
    .filter((r) => !r.isGap)
    .sort((a, b) => b.demandCount - a.demandCount)
    .slice(0, limit)

  return { gaps, covered, walkGapM, all: rows }
}

/** @deprecated Prefer buildDestinationAnalysis — kept for map cell layers */
export function buildPriorityShortlist(cells, trips, options) {
  const ranked = (cells ?? [])
    .filter((c) => (c.demandCount ?? 0) > 0)
    .slice()
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return (b.demandCount ?? 0) - (a.demandCount ?? 0)
    })
    .slice(0, options?.limit ?? 10)

  return ranked.map((cell) => ({
    id: cell.id,
    placeName: `Zone ${cell.id}`,
    facilityType: options?.facilityType,
    demandCount: cell.demandCount,
    nearestM: cell.nearestM,
    score: cell.score,
    center: cell.center,
    bounds: cell.bounds,
  }))
}

/** RGB for score 0..1 — cool green → warm red (build priority) */
export function scoreToRgb(score) {
  const s = clamp01(score)
  const stops = [
    { t: 0, r: 26, g: 127, b: 75 },
    { t: 0.35, r: 154, g: 107, b: 18 },
    { t: 0.65, r: 196, g: 92, b: 26 },
    { t: 1, r: 180, g: 35, b: 24 },
  ]
  let i = 0
  while (i < stops.length - 2 && s > stops[i + 1].t) i += 1
  const a = stops[i]
  const b = stops[i + 1]
  const u = (s - a.t) / (b.t - a.t || 1)
  return {
    r: Math.round(a.r + (b.r - a.r) * u),
    g: Math.round(a.g + (b.g - a.g) * u),
    b: Math.round(a.b + (b.b - a.b) * u),
  }
}

export function scoreToColor(score, alpha = 0.55) {
  const { r, g, b } = scoreToRgb(score)
  return `rgba(${r},${g},${b},${alpha})`
}
