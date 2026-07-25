/**
 * 백엔드 장소/운행 API
 * GET /api/infrastructure
 * GET /api/trips/replay
 */

const CATEGORY_TO_TYPE = {
  toilet: "restroom",
  restaurant: "restaurant",
  store: "restaurant", // 무장애가게 → 맵에서는 레스토랑과 동일 레이어
  parking: "parking",
  charging_station: "charging",
  elevator: "elevator",
}

const CATEGORY_LABEL = {
  toilet: "화장실",
  restaurant: "음식점",
  store: "음식점",
  parking: "주차장",
  charging_station: "충전시설",
  elevator: "엘리베이터",
}

const REGION_MATCHERS = [
  { id: "haeundae", name: "해운대구", re: /해운대/ },
  { id: "suyeong", name: "수영구", re: /수영/ },
  { id: "namgu", name: "남구", re: /남구/ },
  { id: "junggu", name: "중구", re: /중구/ },
  { id: "seogu", name: "서구", re: /서구/ },
  { id: "dongnae", name: "동래구", re: /동래/ },
  { id: "busanjin", name: "부산진구", re: /부산진|서면/ },
  { id: "yeonje", name: "연제구", re: /연제/ },
]

function ynToStatus(value) {
  if (value == null || value === "") return "UNKNOWN"
  const v = String(value).trim().toUpperCase()
  if (["Y", "YES", "TRUE", "1", "있음", "O"].includes(v)) return "PASS"
  if (["N", "NO", "FALSE", "0", "없음", "X"].includes(v)) return "FAIL"
  return "UNKNOWN"
}

function regionFromAddress(address = "") {
  const hit = REGION_MATCHERS.find((r) => r.re.test(address))
  return hit?.id ?? null
}

function detailsToFacilities(details, category) {
  let d = details ?? {}
  if (typeof d === "string") {
    try {
      d = JSON.parse(d)
    } catch {
      d = {}
    }
  }
  const facilities = {
    stepFree: ynToStatus(d["입구무턱"] ?? d["일층"]),
    ramp: ynToStatus(d["경사로"]),
    restroom: ynToStatus(d["장애인화장실"]),
    parking: ynToStatus(d["장애인주차장"] ?? d["주차장"]),
    elevator: ynToStatus(d["엘리베이터"]),
    charging: "UNKNOWN",
  }

  if (category === "toilet") facilities.restroom = "PASS"
  if (category === "parking") facilities.parking = "PASS"
  if (category === "charging_station") facilities.charging = "PASS"
  if (category === "elevator") facilities.elevator = "PASS"

  return facilities
}

function overallStatus(facilities, isBarrierFree) {
  const values = Object.values(facilities ?? {})
  if (values.includes("FAIL")) return "FAIL"
  if (isBarrierFree === false) return "FAIL"
  if (values.includes("UNKNOWN") && !values.includes("PASS")) return "UNKNOWN"
  if (values.some((v) => v === "PASS") || isBarrierFree) return "PASS"
  return "UNKNOWN"
}

/** 인프라 POI → 프론트 Place 형태 */
export function mapInfrastructureToPlace(row) {
  const type = CATEGORY_TO_TYPE[row.category] ?? row.category
  const facilities = detailsToFacilities(row.details, row.category)
  return {
    id: `infra-${row.id}`,
    name: row.facility_name,
    category: CATEGORY_LABEL[row.category] ?? row.category,
    type,
    regionId: regionFromAddress(row.address ?? ""),
    address: row.address ?? "",
    hours: "—",
    lat: row.lat,
    lng: row.lng,
    status: overallStatus(facilities, row.is_barrier_free),
    wheelchair: row.is_barrier_free ? ["manual", "power"] : [],
    facilities,
    note: row.is_barrier_free ? "배리어프리 시설" : "",
    duribalDemand: 0,
    duribalWalkMin: null,
    timeSlots: ["morning", "afternoon", "evening", "night"],
    source: "api",
  }
}

/** 두리발 하차 지점 클러스터 → Place */
export function mapTripsToDuribalPlaces(trips = []) {
  const buckets = new Map()
  for (const trip of trips) {
    if (trip.dest_lat == null || trip.dest_lng == null) continue
    const key = `${Number(trip.dest_lat).toFixed(3)},${Number(trip.dest_lng).toFixed(3)}`
    const prev = buckets.get(key)
    if (prev) {
      prev.count += 1
      continue
    }
    buckets.set(key, {
      lat: Number(trip.dest_lat),
      lng: Number(trip.dest_lng),
      address: trip.destination_address ?? trip.destination_dong ?? "",
      dong: trip.destination_dong ?? "",
      count: 1,
    })
  }

  return [...buckets.entries()].map(([key, b], index) => ({
    id: `duribal-${key}`,
    name: b.dong ? `두리발 하차 · ${b.dong}` : `두리발 하차 지점 ${index + 1}`,
    category: "두리발",
    type: "duribal",
    regionId: regionFromAddress(b.address || b.dong),
    address: b.address || b.dong || "",
    hours: "—",
    lat: b.lat,
    lng: b.lng,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "UNKNOWN",
      ramp: "UNKNOWN",
      restroom: "UNKNOWN",
      parking: "UNKNOWN",
      elevator: "UNKNOWN",
      charging: "UNKNOWN",
    },
    note: `하차 ${b.count}건 (운행 데이터)`,
    duribalDemand: b.count,
    duribalWalkMin: null,
    timeSlots: ["morning", "afternoon", "evening", "night"],
    source: "api",
  }))
}

async function getJson(path) {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`${path} → ${res.status}`)
  return res.json()
}

/**
 * 맵용 장소 로드. API 실패 시 null 반환(호출측에서 mock 폴백).
 */
export async function fetchMapPlaces({ limit = 3000 } = {}) {
  const [infra, trips] = await Promise.all([
    getJson(`/api/infrastructure?limit=${limit}`),
    getJson(`/api/trips/replay?limit=${limit}`).catch(() => []),
  ])

  const places = (Array.isArray(infra) ? infra : [])
    .filter((row) => row.lat != null && row.lng != null)
    .map(mapInfrastructureToPlace)

  const duribalPlaces = mapTripsToDuribalPlaces(Array.isArray(trips) ? trips : [])

  return [...places, ...duribalPlaces]
}
