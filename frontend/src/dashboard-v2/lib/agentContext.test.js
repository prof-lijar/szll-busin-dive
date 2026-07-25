import { describe, expect, it } from "vitest"
import { buildExtraContext, buildAnalysisContext } from "./agentContext.js"

// ── fixtures ────────────────────────────────────────────────────────────────

const dongA = {
  name: "좌4동",
  gap_rank: 1,
  demand_rank: 1,
  trips: 7358,
  wc_trips: 5998,
  wc_share: 0.815,
  cancelled: 908,
  cancel_rate: 0.123,
  supply_total: 26,
  trips_per_infra: 283.0,
  quadrant: "P1",
  deficit_types: ["parking", "elevator"],
  facilities: { toilet: 7, parking: 5, charging: 2, elevator: 12, bf_store: 9 },
  restaurants: 96,
  bf_coverage: 0.094,
  disabled: 677,
  disabled_per_1k: 31.4,
  elderly_share: 0.195,
  population: 21538,
  latent_rank: 18,
  demand_rate: 8.86,
  summary_ko: "좌4동은 수요 1위입니다.",
}

const dongB = {
  name: "반송2동",
  gap_rank: 2,
  demand_rank: 5,
  trips: 3103,
  wc_trips: 2237,
  wc_share: 0.721,
  cancelled: 300,
  cancel_rate: 0.097,
  supply_total: 38,
  trips_per_infra: 81.7,
  quadrant: "P1",
  deficit_types: ["bf_store", "parking"],
  facilities: { toilet: 13, parking: 9, charging: 1, elevator: 15, bf_store: 6 },
  restaurants: 187,
  bf_coverage: 0.032,
  disabled: 2591,
  disabled_per_1k: 130.8,
  elderly_share: 0.41,
  population: 19815,
  latent_rank: 1,
  demand_rate: 0.86,
  summary_ko: "반송2동은 숨은수요 1위입니다.",
}

const mockData = {
  summary: { dongs: [dongA, dongB] },
  survey: {
    dongs: [
      {
        dong: "좌4동",
        restaurants: 96,
        surveyed: 8,
        unsurveyed: 88,
        bf_coverage: 0.094,
        priority_score: 1.0,
        top_unsurveyed: [
          { name: "나베야돈까스", category: "일식", grid_trips: 5407 },
          { name: "경동설렁탕", category: "국탕", grid_trips: 5407 },
          { name: "김치로백병원점", category: "백반", grid_trips: 5407 },
        ],
      },
      {
        dong: "반송2동",
        restaurants: 187,
        surveyed: 6,
        unsurveyed: 181,
        bf_coverage: 0.032,
        priority_score: 0.38,
        top_unsurveyed: [
          { name: "카페로뮤", category: "카페", grid_trips: 1323 },
        ],
      },
    ],
  },
}

// ── buildExtraContext ────────────────────────────────────────────────────────

describe("buildExtraContext", () => {
  it("includes the 랭킹 section with all dongs sorted by gap_rank", () => {
    const ctx = buildExtraContext(mockData, null)
    expect(ctx).toContain("## 랭킹")
    expect(ctx).toContain("1위 | 좌4동")
    expect(ctx).toContain("2위 | 반송2동")
    // gap rank 1 must appear before gap rank 2
    expect(ctx.indexOf("1위 | 좌4동")).toBeLessThan(ctx.indexOf("2위 | 반송2동"))
  })

  it("랭킹 includes trips, wc%, supply, trips_per_infra, deficit types", () => {
    const ctx = buildExtraContext(mockData, null)
    expect(ctx).toContain("7358건")
    expect(ctx).toContain("82%")   // Math.round(0.815 * 100)
    expect(ctx).toContain("26개")
    expect(ctx).toContain("283")
    expect(ctx).toContain("장애인주차장")
    expect(ctx).toContain("장애인승강기")
  })

  it("includes the 매트릭스 section with quadrant labels for every dong", () => {
    const ctx = buildExtraContext(mockData, null)
    expect(ctx).toContain("## 매트릭스")
    expect(ctx).toContain("좌4동")
    expect(ctx).toContain("P1(우선개선(수요↑공급↓))")
    expect(ctx).toContain("반송2동")
  })

  it("includes the 조사 우선순위 section with unsurveyed counts and top restaurants", () => {
    const ctx = buildExtraContext(mockData, null)
    expect(ctx).toContain("## 조사 우선순위")
    expect(ctx).toContain("좌4동")
    expect(ctx).toContain("88곳")          // unsurveyed
    expect(ctx).toContain("나베야돈까스")  // top unsurveyed restaurant
    expect(ctx).toContain("5407건")        // grid_trips
  })

  it("shows top-3 dongs in 상세 when no dong is selected", () => {
    const ctx = buildExtraContext(mockData, null)
    expect(ctx).toContain("## 상세: 격차 상위 3개 동")
    // With only 2 dongs in fixture, both should appear
    expect(ctx).toContain("### 좌4동")
    expect(ctx).toContain("### 반송2동")
  })

  it("shows selected dong's 상세 section when a dong is selected", () => {
    const ctx = buildExtraContext(mockData, "좌4동")
    expect(ctx).toContain("## 상세: 좌4동")
    expect(ctx).toContain("### 좌4동")
    // The other dong should NOT appear in the 상세 section
    expect(ctx).not.toContain("### 반송2동")
  })

  it("상세 includes facility counts, disabled stats, summary sentence", () => {
    const ctx = buildExtraContext(mockData, "좌4동")
    expect(ctx).toContain("화장실 7")
    expect(ctx).toContain("주차 5")
    expect(ctx).toContain("충전 2")
    expect(ctx).toContain("승강기 12")
    expect(ctx).toContain("677명")
    expect(ctx).toContain("좌4동은 수요 1위입니다.")
  })
})

// ── buildAnalysisContext ──────────────────────────────────────────────────────

describe("buildAnalysisContext", () => {
  it("sets region and facilityType from the selected dong", () => {
    const ctx = buildAnalysisContext(mockData, dongA, "좌4동")
    expect(ctx.region).toBe("좌4동")
    expect(ctx.facilityType).toBe("parking")  // first deficit_type
    expect(ctx.walkGapM).toBe(350)
  })

  it("defaults to 해운대구 when no dong is selected", () => {
    const ctx = buildAnalysisContext(mockData, null, null)
    expect(ctx.region).toBe("해운대구")
    expect(ctx.facilityType).toBe("toilet")
  })

  it("includes byFacilityType with all 4 types when a dong is selected", () => {
    const ctx = buildAnalysisContext(mockData, dongA, "좌4동")
    const types = ctx.byFacilityType.map((f) => f.facilityType)
    expect(types).toContain("toilet")
    expect(types).toContain("parking")
    expect(types).toContain("charging")
    expect(types).toContain("elevator")
    const toilet = ctx.byFacilityType.find((f) => f.facilityType === "toilet")
    expect(toilet.facilityCount).toBe(7)
  })

  it("returns empty byFacilityType when no dong is selected", () => {
    const ctx = buildAnalysisContext(mockData, null, null)
    expect(ctx.byFacilityType).toEqual([])
  })

  it("always includes extraContext with all 4 tab sections", () => {
    const ctx = buildAnalysisContext(mockData, dongA, "좌4동")
    expect(ctx.extraContext).toContain("## 랭킹")
    expect(ctx.extraContext).toContain("## 매트릭스")
    expect(ctx.extraContext).toContain("## 조사 우선순위")
    expect(ctx.extraContext).toContain("## 상세")
  })
})
