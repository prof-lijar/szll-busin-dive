import { describe, expect, it } from "vitest"
import {
  DIST_CAP_M,
  buildDestinationAnalysis,
  buildInequalityLayers,
  distNorm,
  filterInfraByRegion,
  filterInfrastructure,
  filterTripsByRegion,
  nearestFacilityMeters,
  normalizeDestinationStem,
  scoreFromDemandAndDistance,
  scoreToRgb,
} from "./inequalityScore.js"

const toiletNear = {
  id: 1,
  category: "toilet",
  lat: 35.18,
  lng: 129.2,
  is_barrier_free: true,
  address: "부산광역시 해운대구 송정동 1",
}

const parkingFar = {
  id: 2,
  category: "parking",
  lat: 35.22,
  lng: 129.25,
  is_barrier_free: true,
  address: "부산광역시 수영구 민락동 1",
}

describe("distNorm", () => {
  it("is 0 at the facility and 1 at or beyond DIST_CAP", () => {
    expect(distNorm(0)).toBe(0)
    expect(distNorm(DIST_CAP_M)).toBe(1)
    expect(distNorm(DIST_CAP_M * 2)).toBe(1)
  })

  it("treats missing distance as maximum inequality", () => {
    expect(distNorm(null)).toBe(1)
    expect(distNorm(Number.NaN)).toBe(1)
  })
})

describe("scoreFromDemandAndDistance", () => {
  it("returns 0 when demand is zero even if facility is far", () => {
    expect(scoreFromDemandAndDistance(0, DIST_CAP_M)).toBe(0)
  })

  it("scores higher when the same demand is farther from a facility", () => {
    const near = scoreFromDemandAndDistance(1, 50)
    const far = scoreFromDemandAndDistance(1, 1400)
    expect(far).toBeGreaterThan(near)
  })

  it("caps priority at 1", () => {
    expect(scoreFromDemandAndDistance(2, DIST_CAP_M * 3)).toBe(1)
  })
})

describe("nearestFacilityMeters", () => {
  it("returns DIST_CAP when no facilities exist", () => {
    expect(nearestFacilityMeters(35.18, 129.2, [])).toBe(DIST_CAP_M)
  })

  it("picks the closest facility", () => {
    const near = nearestFacilityMeters(35.1801, 129.2001, [toiletNear, parkingFar])
    const onlyFar = nearestFacilityMeters(35.1801, 129.2001, [parkingFar])
    expect(near).toBeLessThan(100)
    expect(onlyFar).toBeGreaterThan(near)
  })
})

describe("filterInfrastructure", () => {
  it("keeps matching barrier-free category with coordinates", () => {
    const rows = [
      toiletNear,
      { ...toiletNear, id: 3, is_barrier_free: false },
      { ...toiletNear, id: 4, category: "parking" },
      { ...toiletNear, id: 5, lat: null },
    ]
    expect(filterInfrastructure(rows, "toilet")).toEqual([toiletNear])
  })
})

describe("region filters", () => {
  it("filters trips by destination_dong substring", () => {
    const trips = [
      { id: 1, destination_dong: "부산광역시 해운대구 송정동" },
      { id: 2, destination_dong: "부산광역시 수영구 민락동" },
    ]
    expect(filterTripsByRegion(trips, "해운대구")).toHaveLength(1)
    expect(filterTripsByRegion(trips, "all")).toHaveLength(2)
  })

  it("filters infrastructure by address substring", () => {
    expect(filterInfraByRegion([toiletNear, parkingFar], "해운대구")).toEqual([toiletNear])
  })
})

describe("buildInequalityLayers", () => {
  it("returns empty layers when there are no trips", () => {
    expect(buildInequalityLayers({ trips: [], facilities: [toiletNear] })).toEqual({
      cells: [],
      heatPoints: [],
      bounds: null,
      maxDemand: 0,
    })
  })

  it("gives higher cell score to demand far from the selected facility type", () => {
    const trips = [
      { dest_lat: 35.1801, dest_lng: 129.2001 }, // near toilet
      { dest_lat: 35.21, dest_lng: 129.24 }, // far from toilet
      { dest_lat: 35.2105, dest_lng: 129.2405 }, // far cluster
    ]
    const { cells } = buildInequalityLayers({
      trips,
      facilities: [toiletNear],
    })

    expect(cells.length).toBeGreaterThanOrEqual(2)
    const byDemand = [...cells].sort((a, b) => b.nearestM - a.nearestM)
    expect(byDemand[0].score).toBeGreaterThan(byDemand[byDemand.length - 1].score)
  })

  it("emits one heat point per trip destination weighted by nearest-facility inequality", () => {
    const trips = [
      { dest_lat: 35.1801, dest_lng: 129.2001 },
      { dest_lat: 35.21, dest_lng: 129.24 },
    ]
    const { heatPoints } = buildInequalityLayers({
      trips,
      facilities: [toiletNear],
    })

    expect(heatPoints).toHaveLength(2)
    expect(heatPoints[1].intensity).toBeGreaterThan(heatPoints[0].intensity)
  })
})

describe("scoreToRgb", () => {
  it("moves toward red as priority increases", () => {
    const low = scoreToRgb(0)
    const high = scoreToRgb(1)
    expect(high.r).toBeGreaterThan(low.r)
    expect(high.g).toBeLessThan(low.g)
  })
})

describe("normalizeDestinationStem", () => {
  it("merges apartment address variants into one stem", () => {
    const a = normalizeDestinationStem("송정동 송정휴먼시아2단지아파트 202동")
    const b = normalizeDestinationStem("해운대구 송정동 송정휴먼시아2단지아파트 206동")
    const c = normalizeDestinationStem("부산광역시 해운대구 송정동 ㅎ송정2휴먼시아 204동")
    expect(a).toBe(b)
    expect(a).toContain("휴먼시아")
    expect(c).toContain("휴먼시아")
  })
})

describe("buildDestinationAnalysis", () => {
  const toiletNear = {
    id: 1,
    category: "toilet",
    facility_name: "단지 화장실",
    lat: 35.18,
    lng: 129.2,
    is_barrier_free: true,
  }
  const toiletFar = {
    id: 2,
    category: "toilet",
    facility_name: "먼 화장실",
    lat: 35.22,
    lng: 129.25,
    is_barrier_free: true,
  }

  it("clusters by address stem and splits gap vs covered by walk threshold", () => {
    const trips = [
      {
        dest_lat: 35.1801,
        dest_lng: 129.2001,
        destination_address: "송정동 송정휴먼시아2단지아파트 202동",
      },
      {
        dest_lat: 35.1802,
        dest_lng: 129.2002,
        destination_address: "해운대구 송정동 송정휴먼시아2단지아파트 206동",
      },
      {
        dest_lat: 35.21,
        dest_lng: 129.24,
        destination_address: "송정동 송정역 동해선",
      },
      {
        dest_lat: 35.2101,
        dest_lng: 129.2401,
        destination_address: "송정동 송정역 동해선",
      },
    ]

    const result = buildDestinationAnalysis(trips, [toiletNear, toiletFar], {
      facilityType: "toilet",
      walkGapM: 350,
      limit: 10,
    })

    expect(result.gaps.some((g) => g.placeName.includes("송정역"))).toBe(true)
    const station = result.gaps.find((g) => g.placeName.includes("송정역"))
    expect(station.demandCount).toBe(2)
    expect(station.nearestM).toBeGreaterThan(350)
    expect(station.nearestName).toBeTruthy()

    const covered = result.covered.find((g) => g.placeName.includes("휴먼시아"))
    expect(covered).toBeTruthy()
    expect(covered.nearestM).toBeLessThanOrEqual(350)
    expect(covered.nearestName).toBe("단지 화장실")
  })

  it("does not invent clusters without trip destinations", () => {
    const result = buildDestinationAnalysis([], [toiletNear], {
      facilityType: "toilet",
    })
    expect(result.gaps).toEqual([])
    expect(result.covered).toEqual([])
  })
})
