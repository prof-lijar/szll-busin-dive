/** Mock Busan places — later replace with place DB */

export const WHEELCHAIR_TYPES = [
  { id: "manual", label: "수동휠체어" },
  { id: "power", label: "전동휠체어" },
  { id: "scooter", label: "전동스쿠터" },
]

export const FACILITY_NEEDS = [
  { id: "stepFree", label: "무단차 입구" },
  { id: "ramp", label: "경사로" },
  { id: "restroom", label: "장애인 화장실" },
  { id: "parking", label: "장애인 주차장" },
  { id: "elevator", label: "엘리베이터" },
  { id: "charging", label: "충전시설" },
]

/** 맵 페이지 편의시설 레이어 (API에 없는 타입은 제외) */
export const MAP_LAYERS = [
  { id: "restroom", label: "장애인 화장실" },
  { id: "elevator", label: "엘리베이터" },
  { id: "duribal", label: "두리발" },
  { id: "restaurant", label: "레스토랑" },
  { id: "parking", label: "장애인 주차장" },
]

/** 두리발 수요 핫스팟 기준 (맵 레이어) */
export const DURIBAL_HOTSPOT_MIN = 30


export const TIME_SLOTS = [
  { id: "all", label: "전체 시간" },
  { id: "morning", label: "오전 (06–12)" },
  { id: "afternoon", label: "오후 (12–18)" },
  { id: "evening", label: "저녁 (18–22)" },
  { id: "night", label: "심야 (22–06)" },
]

export const REGIONS = [
  { id: "haeundae", name: "해운대구", passRate: 71, places: 28 },
  { id: "suyeong", name: "수영구", passRate: 64, places: 19 },
  { id: "namgu", name: "남구", passRate: 58, places: 22 },
  { id: "junggu", name: "중구", passRate: 52, places: 15 },
  { id: "seogu", name: "서구", passRate: 47, places: 12 },
  { id: "dongnae", name: "동래구", passRate: 66, places: 24 },
  { id: "busanjin", name: "부산진구", passRate: 61, places: 31 },
  { id: "yeonje", name: "연제구", passRate: 69, places: 17 },
]

/**
 * 해운대 구역(동) — 데이터 범위가 해운대라 구 단위 대신 구역 필터로 사용
 * match: 주소/동명에 대한 정규식
 */
export const ZONES = [
  { id: "songjeong", name: "송정동", match: /송정/ },
  { id: "udong", name: "우동", match: /우동|해운대해수욕장|달맞이/ },
  { id: "jungdong", name: "중동", match: /중동/ },
  { id: "jwadong", name: "좌동", match: /좌동/ },
  { id: "jaesong", name: "재송동", match: /재송/ },
  { id: "banyeo", name: "반여동", match: /반여/ },
  { id: "bansong", name: "반송동", match: /반송/ },
]

export function getZone(id) {
  return ZONES.find((z) => z.id === id)
}

export function zoneFromText(text = "") {
  const hit = ZONES.find((z) => z.match.test(text))
  return hit?.id ?? null
}

/** Origins for journey preview (MVP: select only) */
export const ORIGINS = [
  {
    id: "o1",
    name: "부산역",
    nameEn: "Busan Station",
    address: "부산 동구 중앙대로 206",
    addressEn: "206 Jungang-daero, Dong-gu, Busan",
    lat: 35.1151,
    lng: 129.0414,
  },
  {
    id: "o2",
    name: "서면역",
    nameEn: "Seomyeon Station",
    address: "부산 부산진구 중앙대로 730",
    addressEn: "730 Jungang-daero, Busanjin-gu, Busan",
    lat: 35.1579,
    lng: 129.0593,
  },
  {
    id: "o3",
    name: "해운대역",
    nameEn: "Haeundae Station",
    address: "부산 해운대구 우동",
    addressEn: "U-dong, Haeundae-gu, Busan",
    lat: 35.1636,
    lng: 129.1589,
  },
  {
    id: "o4",
    name: "연산역",
    nameEn: "Yeonsan Station",
    address: "부산 연제구 중앙대로",
    addressEn: "Jungang-daero, Yeonje-gu, Busan",
    lat: 35.1862,
    lng: 129.0815,
  },
]

/**
 * Places: restaurants + support facilities
 * accessibility fields: PASS | UNKNOWN | FAIL | boolean/null legacy mapped in UI
 */
export const PLACES = [
  {
    id: "p1",
    name: "송정 바다식당",
    nameEn: "Songjeong Sea Restaurant",
    category: "음식점",
    type: "restaurant",
    regionId: "haeundae",
    address: "부산 해운대구 송정중앙로 28",
    addressEn: "28 Songjeongjungang-ro, Haeundae-gu, Busan",
    hours: "11:00–21:30",
    lat: 35.1786,
    lng: 129.1994,
    status: "PASS",
    wheelchair: ["manual", "power"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "UNKNOWN",
      parking: "PASS",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    entranceWidth: 92,
    doorThreshold: 0,
    verifiedAt: "2026-07-12",
    note: "무단차 입구·장애인 주차 확인. 화장실은 추가 검증 필요.",
    noteEn:
      "Step-free entrance and accessible parking confirmed. Restroom needs more verification.",
    duribalDemand: 48,
    duribalWalkMin: 4,
    timeSlots: ["morning", "afternoon", "evening"],
  },
  {
    id: "p2",
    name: "광안리 브런치랩",
    nameEn: "Gwangalli Brunch Lab",
    category: "카페",
    type: "restaurant",
    regionId: "suyeong",
    address: "부산 수영구 광안해변로 219",
    addressEn: "219 Gwanganhaebyeon-ro, Suyeong-gu, Busan",
    hours: "09:00–20:00",
    lat: 35.1532,
    lng: 129.1186,
    status: "UNKNOWN",
    wheelchair: ["manual"],
    facilities: {
      stepFree: "UNKNOWN",
      ramp: "UNKNOWN",
      restroom: "UNKNOWN",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    entranceWidth: 80,
    doorThreshold: 3,
    verifiedAt: null,
    note: "경사로·화장실 미확인 · 현장검증 대기",
    noteEn: "Ramp/restroom unverified · awaiting field check",
    duribalDemand: 36,
    duribalWalkMin: 6,
    timeSlots: ["morning", "afternoon"],
  },
  {
    id: "p3",
    name: "서면 라멘코너",
    nameEn: "Seomyeon Ramen Corner",
    category: "음식점",
    type: "restaurant",
    regionId: "busanjin",
    address: "부산 부산진구 서전로10번길 15",
    addressEn: "15 Seojeon-ro 10beon-gil, Busanjin-gu, Busan",
    hours: "11:30–22:00",
    lat: 35.1565,
    lng: 129.0588,
    status: "FAIL",
    wheelchair: [],
    facilities: {
      stepFree: "FAIL",
      ramp: "FAIL",
      restroom: "FAIL",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "FAIL",
    },
    entranceWidth: 65,
    doorThreshold: 8,
    verifiedAt: "2026-07-08",
    note: "문턱 8cm, 출입폭 65cm — 전동휠체어 FAIL",
    noteEn: "8cm threshold, 65cm entrance — power wheelchair FAIL",
    duribalDemand: 62,
    duribalWalkMin: 3,
    timeSlots: ["afternoon", "evening"],
  },
  {
    id: "p4",
    name: "동래온천 국밥",
    nameEn: "Dongnae Oncheon Gukbap",
    category: "음식점",
    type: "restaurant",
    regionId: "dongnae",
    address: "부산 동래구 금강공원로20번길 18",
    addressEn: "18 Geumganggongwon-ro 20beon-gil, Dongnae-gu, Busan",
    hours: "08:00–21:00",
    lat: 35.2208,
    lng: 129.0841,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "PASS",
      elevator: "PASS",
      charging: "PASS",
    },
    entranceWidth: 100,
    doorThreshold: 0,
    verifiedAt: "2026-07-18",
    note: "엘리베이터·충전·장애인주차 완비",
    noteEn: "Elevator, charging, and accessible parking available",
    duribalDemand: 41,
    duribalWalkMin: 5,
    timeSlots: ["morning", "afternoon", "evening", "night"],
  },
  {
    id: "p5",
    name: "남포동 어묵포차",
    nameEn: "Nampo Odeng Pocha",
    category: "음식점",
    type: "restaurant",
    regionId: "junggu",
    address: "부산 중구 자갈치해안로 52",
    addressEn: "52 Jagalchihaean-ro, Jung-gu, Busan",
    hours: "12:00–23:00",
    lat: 35.0972,
    lng: 129.0305,
    status: "UNKNOWN",
    wheelchair: ["manual"],
    facilities: {
      stepFree: "FAIL",
      ramp: "FAIL",
      restroom: "UNKNOWN",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    entranceWidth: 75,
    doorThreshold: 4,
    verifiedAt: null,
    note: "좁은 골목 · 두리발 수요는 높으나 접근성 미확인",
    noteEn: "Narrow alley · high Duribal demand but accessibility unknown",
    duribalDemand: 55,
    duribalWalkMin: 8,
    timeSlots: ["afternoon", "evening"],
  },
  {
    id: "p6",
    name: "연산 키친테이블",
    nameEn: "Yeonsan Kitchen Table",
    category: "음식점",
    type: "restaurant",
    regionId: "yeonje",
    address: "부산 연제구 중앙대로 1001",
    addressEn: "1001 Jungang-daero, Yeonje-gu, Busan",
    hours: "11:00–22:00",
    lat: 35.1868,
    lng: 129.0809,
    status: "PASS",
    wheelchair: ["manual", "power"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "PASS",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    entranceWidth: 95,
    doorThreshold: 0,
    verifiedAt: "2026-07-20",
    note: "테이블·통로폭 PASS",
    noteEn: "Table and aisle width PASS",
    duribalDemand: 33,
    duribalWalkMin: 2,
    timeSlots: ["morning", "afternoon", "evening"],
  },
  {
    id: "p7",
    name: "용호동 파스타집",
    nameEn: "Yongho Pasta House",
    category: "음식점",
    type: "restaurant",
    regionId: "namgu",
    address: "부산 남구 용호로 84",
    addressEn: "84 Yongho-ro, Nam-gu, Busan",
    hours: "17:00–22:30",
    lat: 35.1204,
    lng: 129.1128,
    status: "FAIL",
    wheelchair: [],
    facilities: {
      stepFree: "FAIL",
      ramp: "FAIL",
      restroom: "FAIL",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "FAIL",
    },
    entranceWidth: 70,
    doorThreshold: 12,
    verifiedAt: "2026-07-05",
    note: "계단 입구만 존재",
    noteEn: "Stairs-only entrance",
    duribalDemand: 22,
    duribalWalkMin: 10,
    timeSlots: ["evening"],
  },
  {
    id: "p8",
    name: "감천 카페테라스",
    nameEn: "Gamcheon Cafe Terrace",
    category: "카페",
    type: "restaurant",
    regionId: "seogu",
    address: "부산 서구 감천로 8",
    addressEn: "8 Gamcheon-ro, Seo-gu, Busan",
    hours: "10:00–18:00",
    lat: 35.0975,
    lng: 129.0104,
    status: "UNKNOWN",
    wheelchair: [],
    facilities: {
      stepFree: "UNKNOWN",
      ramp: "UNKNOWN",
      restroom: "FAIL",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    entranceWidth: 72,
    doorThreshold: null,
    verifiedAt: null,
    note: "경사 지대 · 현장검증 우선순위 높음",
    noteEn: "Sloped area · high verification priority",
    duribalDemand: 18,
    duribalWalkMin: 12,
    timeSlots: ["morning", "afternoon"],
  },
  // Support facilities
  {
    id: "s1",
    name: "송정 공영 장애인화장실",
    nameEn: "Songjeong Public Accessible Restroom",
    category: "화장실",
    type: "restroom",
    regionId: "haeundae",
    address: "부산 해운대구 송정동",
    addressEn: "Songjeong-dong, Haeundae-gu, Busan",
    hours: "24시간",
    hoursEn: "24 hours",
    lat: 35.1798,
    lng: 129.2011,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "UNKNOWN",
      elevator: "FAIL",
      charging: "FAIL",
    },
    note: "송정 해변 인근 지원시설",
    noteEn: "Support facility near Songjeong Beach",
    duribalDemand: 12,
    duribalWalkMin: 3,
    timeSlots: ["morning", "afternoon", "evening", "night"],
  },
  {
    id: "s2",
    name: "광안리 장애인주차장",
    nameEn: "Gwangalli Accessible Parking",
    category: "주차장",
    type: "parking",
    regionId: "suyeong",
    address: "부산 수영구 광안동",
    addressEn: "Gwangan-dong, Suyeong-gu, Busan",
    hours: "06:00–24:00",
    lat: 35.1541,
    lng: 129.1172,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "UNKNOWN",
      parking: "PASS",
      elevator: "FAIL",
      charging: "PASS",
    },
    note: "충전면 2면 포함",
    noteEn: "Includes 2 charging bays",
    duribalDemand: 20,
    duribalWalkMin: 4,
    timeSlots: ["morning", "afternoon", "evening"],
  },
  {
    id: "s3",
    name: "서면 전동휠체어 충전소",
    nameEn: "Seomyeon Power Wheelchair Charging",
    category: "충전시설",
    type: "charging",
    regionId: "busanjin",
    address: "부산 부산진구 부전동",
    addressEn: "Bujeon-dong, Busanjin-gu, Busan",
    hours: "09:00–21:00",
    lat: 35.1588,
    lng: 129.0605,
    status: "PASS",
    wheelchair: ["power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "UNKNOWN",
      parking: "PASS",
      elevator: "PASS",
      charging: "PASS",
    },
    note: "실내 충전 · 대기 좌석",
    noteEn: "Indoor charging · waiting seats",
    duribalDemand: 15,
    duribalWalkMin: 5,
    timeSlots: ["morning", "afternoon", "evening"],
  },
  {
    id: "s4",
    name: "자갈치 공용 화장실",
    nameEn: "Jagalchi Public Restroom",
    category: "화장실",
    type: "restroom",
    regionId: "junggu",
    address: "부산 중구 자갈치동",
    addressEn: "Jagalchi-dong, Jung-gu, Busan",
    hours: "08:00–22:00",
    lat: 35.0965,
    lng: 129.0318,
    status: "UNKNOWN",
    wheelchair: ["manual"],
    facilities: {
      stepFree: "UNKNOWN",
      ramp: "UNKNOWN",
      restroom: "UNKNOWN",
      parking: "FAIL",
      elevator: "FAIL",
      charging: "FAIL",
    },
    note: "장애인 칸 여부 재확인 필요",
    noteEn: "Accessible stall needs re-check",
    duribalDemand: 28,
    duribalWalkMin: 2,
    timeSlots: ["afternoon", "evening"],
  },
  {
    id: "s5",
    name: "해운대 해수욕장 장애인화장실",
    nameEn: "Haeundae Beach Accessible Restroom",
    category: "화장실",
    type: "restroom",
    regionId: "haeundae",
    address: "부산 해운대구 우동",
    addressEn: "U-dong, Haeundae-gu, Busan",
    hours: "06:00–24:00",
    lat: 35.1588,
    lng: 129.1604,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "PASS",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    note: "해변 메인 접근로 인근",
    noteEn: "Near main beach access path",
    duribalDemand: 34,
    duribalWalkMin: 2,
    timeSlots: ["morning", "afternoon", "evening", "night"],
  },
  {
    id: "s6",
    name: "동래온천 공영 화장실",
    nameEn: "Dongnae Oncheon Public Restroom",
    category: "화장실",
    type: "restroom",
    regionId: "dongnae",
    address: "부산 동래구 온천동",
    addressEn: "Oncheon-dong, Dongnae-gu, Busan",
    hours: "06:00–22:00",
    lat: 35.2215,
    lng: 129.0852,
    status: "PASS",
    wheelchair: ["manual", "power"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "PASS",
      elevator: "FAIL",
      charging: "FAIL",
    },
    note: "온천 일대 공영 지원시설",
    noteEn: "Public support near hot springs",
    duribalDemand: 19,
    duribalWalkMin: 4,
    timeSlots: ["morning", "afternoon", "evening"],
  },
  {
    id: "s7",
    name: "서면 중앙공원 화장실",
    nameEn: "Seomyeon Central Park Restroom",
    category: "화장실",
    type: "restroom",
    regionId: "busanjin",
    address: "부산 부산진구 부전동",
    addressEn: "Bujeon-dong, Busanjin-gu, Busan",
    hours: "24시간",
    hoursEn: "24 hours",
    lat: 35.1572,
    lng: 129.0596,
    status: "PASS",
    wheelchair: ["manual", "power", "scooter"],
    facilities: {
      stepFree: "PASS",
      ramp: "PASS",
      restroom: "PASS",
      parking: "UNKNOWN",
      elevator: "FAIL",
      charging: "UNKNOWN",
    },
    note: "서면 중심부 · 수요 높은 구역",
    noteEn: "Seomyeon center · high-demand zone",
    duribalDemand: 40,
    duribalWalkMin: 3,
    timeSlots: ["morning", "afternoon", "evening", "night"],
  },
]

export const VERIFY_TARGETS = [
  {
    id: "v1",
    placeId: "p2",
    priority: "high",
    reason: "경사로·화장실 미확인",
    reasonEn: "Ramp/restroom unverified",
    assigned: "김검증",
    assignedEn: "Kim Verifier",
    due: "2026-07-26",
  },
  {
    id: "v2",
    placeId: "p5",
    priority: "medium",
    reason: "출입폭·문턱 재측정",
    reasonEn: "Re-measure entrance width/threshold",
    assigned: "이현장",
    assignedEn: "Lee Field",
    due: "2026-07-27",
  },
  {
    id: "v3",
    placeId: "p8",
    priority: "high",
    reason: "경사지 접근성 전면 점검",
    reasonEn: "Full accessibility check on slope",
    assigned: "박확인",
    assignedEn: "Park Check",
    due: "2026-07-25",
  },
  {
    id: "v4",
    placeId: "p3",
    priority: "low",
    reason: "개선 후 재검증",
    reasonEn: "Re-verify after improvements",
    assigned: "최재검",
    assignedEn: "Choi Reverify",
    due: "2026-07-30",
  },
]

export const BUSAN_CENTER = { lat: 35.1796, lng: 129.0756 }

export function getRegion(id) {
  return REGIONS.find((r) => r.id === id)
}

export function getPlace(id) {
  return PLACES.find((p) => p.id === id)
}

export function restaurantsOnly(places = PLACES) {
  return places.filter((p) => p.type === "restaurant")
}

export function supportNear(place, radiusKm = 1.8) {
  if (!place) return []
  return PLACES.filter((p) => {
    if (p.id === place.id) return false
    if (!["restroom", "parking", "charging"].includes(p.type)) return false
    return haversineKm(place.lat, place.lng, p.lat, p.lng) <= radiusKm
  }).sort(
    (a, b) =>
      haversineKm(place.lat, place.lng, a.lat, a.lng) -
      haversineKm(place.lat, place.lng, b.lat, b.lng),
  )
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function filterPlaces(places, { region, wheelchair, timeSlot, status, needs, query, types }) {
  const q = (query ?? "").trim().toLowerCase()
  return places.filter((place) => {
    if (types != null) {
      if (!types.length) return false
      const typeSet = new Set(types)
      const byType = typeSet.has(place.type)
      const byDuribalDemand =
        typeSet.has("duribal") &&
        place.type !== "duribal" &&
        (place.duribalDemand ?? 0) >= DURIBAL_HOTSPOT_MIN
      if (!byType && !byDuribalDemand) return false
    }
    if (region && region !== "all" && place.regionId !== region) return false
    if (wheelchair && wheelchair !== "all" && !(place.wheelchair ?? []).includes(wheelchair)) {
      return false
    }
    if (timeSlot && timeSlot !== "all" && !place.timeSlots?.includes(timeSlot)) return false
    if (status && status !== "all" && place.status !== status) return false
    if (needs?.length) {
      const blocked = needs.some((need) => place.facilities?.[need] === "FAIL")
      if (blocked) return false
    }
    if (q) {
      const hay = `${place.name} ${place.nameEn ?? ""} ${place.category} ${place.address} ${place.addressEn ?? ""}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function regionFacilityStats(places = PLACES, regionId = null) {
  const scoped = regionId
    ? places.filter((p) => p.regionId === regionId)
    : places
  const countType = (type) => scoped.filter((p) => p.type === type).length
  return {
    total: scoped.length,
    restaurant: countType("restaurant"),
    restroom: countType("restroom"),
    parking: countType("parking"),
    charging: countType("charging"),
    duribalHotspots: scoped.filter((p) => (p.duribalDemand ?? 0) >= DURIBAL_HOTSPOT_MIN).length,
  }
}

export function overallFromFacilities(facilities) {
  const values = Object.values(facilities ?? {})
  if (values.includes("FAIL")) return "FAIL"
  if (values.includes("UNKNOWN")) return "UNKNOWN"
  if (values.length && values.every((v) => v === "PASS")) return "PASS"
  return "UNKNOWN"
}
