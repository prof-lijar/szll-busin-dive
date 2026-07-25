import { describe, expect, it } from "vitest"
import {
  classifyTableHeaders,
  detectFacilityTypeIntent,
  matchAnalysisPlace,
  normalizePlaceQuery,
  resolveAutoMapFocus,
  scorePlaceSimilarity,
  singleDestinationFromReplyTables,
} from "./matchAnalysisPlace"

const places = [
  {
    id: "송정휴먼시아2단지",
    placeName: "송정휴먼시아2단지",
    nearestName: "송정2 휴먼시아",
    facilityType: "toilet",
  },
  {
    id: "송정구덕포길 100",
    placeName: "송정동 송정구덕포길 100",
    nearestName: "플레르관광호텔",
    facilityType: "toilet",
  },
  {
    id: "송정해수욕장",
    placeName: "송정해수욕장",
    nearestName: "송정 호안도로 노상A",
    facilityType: "toilet",
  },
]

const parkingPlaces = [
  {
    id: "송정구덕포길 100",
    placeName: "송정동 송정구덕포길 100",
    nearestName: "송정공영주차장",
    facilityType: "parking",
    nearestM: 520,
  },
]

describe("normalizePlaceQuery", () => {
  it("strips distance suffixes and punctuation", () => {
    expect(normalizePlaceQuery("플레르관광호텔 (463 m)")).toBe("플레르관광호텔")
  })
})

describe("scorePlaceSimilarity", () => {
  it("matches close destination variants", () => {
    expect(
      scorePlaceSimilarity("송정휴먼시아2단지아파트", "송정휴먼시아2단지"),
    ).toBeGreaterThan(0.7)
  })
})

describe("matchAnalysisPlace", () => {
  it("fuzzy-matches destination + nearest facility", () => {
    const hit = matchAnalysisPlace(places, {
      destination: "송정휴먼시아2단지아파트",
      nearestName: "송정2 휴먼시아",
    })
    expect(hit?.id).toBe("송정휴먼시아2단지")
  })

  it("matches gap corridor names", () => {
    const hit = matchAnalysisPlace(places, {
      destination: "송정구덕포길 100",
      nearestName: "플레르관광호텔",
    })
    expect(hit?.id).toBe("송정구덕포길 100")
  })
})

describe("classifyTableHeaders", () => {
  it("detects destination tables", () => {
    const c = classifyTableHeaders([
      "Destination",
      "Trips",
      "Nearest Facility",
      "Distance",
    ])
    expect(c.interactive).toBe(true)
    expect(c.destinationIndex).toBe(0)
    expect(c.nearestIndex).toBe(2)
  })
})

describe("detectFacilityTypeIntent", () => {
  it("detects parking from follow-up questions", () => {
    expect(detectFacilityTypeIntent("what about parking")).toBe("parking")
    expect(detectFacilityTypeIntent("주차 공백은 어디인가요?")).toBe("parking")
  })

  it("prefers the later facility mention", () => {
    expect(
      detectFacilityTypeIntent("We talked about toilets. What about parking?"),
    ).toBe("parking")
  })
})

describe("resolveAutoMapFocus", () => {
  it("focuses single-row destination table while streaming", () => {
    const reply = `
| Destination | Trips | Nearest Facility | Distance |
|---|---:|---|---|
| 송정동 송정구덕포길 100 | 23 | 플레르관광호텔 | 463 m |
`
    const hit = resolveAutoMapFocus({ reply, places })
    expect(hit?.place?.id).toBe("송정구덕포길 100")
  })

  it("does not auto-focus multi-row destination tables", () => {
    const reply = `
| Destination | Trips | Nearest Facility | Distance |
|---|---:|---|---|
| 송정휴먼시아2단지 | 331 | 송정2 휴먼시아 | 81 m |
| 송정해수욕장 | 39 | 송정 호안도로 노상A | 63 m |
`
    expect(singleDestinationFromReplyTables(reply, places)).toBeNull()
    expect(resolveAutoMapFocus({ reply, places })?.place).toBeFalsy()
  })

  it("focuses top gap for priority questions before reply names it", () => {
    const hit = resolveAutoMapFocus({
      question: "Why was this area prioritized?",
      reply: "",
      places,
      gapPlaces: [places[1]],
    })
    expect(hit?.place?.id).toBe("송정구덕포길 100")
  })

  it("switches to parking places for parking follow-ups", () => {
    const hit = resolveAutoMapFocus({
      question: "what about parking",
      reply: "",
      places,
      gapPlaces: [places[1]],
      placesByType: { toilet: places, parking: parkingPlaces },
      gapsByType: { toilet: [places[1]], parking: parkingPlaces },
      facilityTypeHint: "toilet",
    })
    expect(hit?.facilityType).toBe("parking")
    expect(hit?.place?.nearestName).toBe("송정공영주차장")
  })
})
