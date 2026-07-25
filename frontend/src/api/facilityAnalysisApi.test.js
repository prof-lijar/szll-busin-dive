import { afterEach, describe, expect, it, vi } from "vitest"
import { fetchInfrastructure, fetchTrips } from "./facilityAnalysisApi.js"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("fetchTrips", () => {
  it("requests /api/trips/replay with the given limit and returns JSON", async () => {
    const payload = [{ id: 1, dest_lat: 35.18, dest_lng: 129.2 }]
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => payload,
      })),
    )

    const result = await fetchTrips({ limit: 100 })

    expect(fetch).toHaveBeenCalledWith("/api/trips/replay?limit=100")
    expect(result).toEqual(payload)
  })

  it("throws when the response is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        json: async () => ({}),
      })),
    )

    await expect(fetchTrips()).rejects.toThrow("trips fetch failed")
  })
})

describe("fetchInfrastructure", () => {
  it("requests /api/infrastructure with skip and limit", async () => {
    const payload = [{ id: 9, category: "toilet", lat: 35.18, lng: 129.2 }]
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => payload,
      })),
    )

    const result = await fetchInfrastructure({ skip: 0, limit: 500 })

    expect(fetch).toHaveBeenCalledWith("/api/infrastructure?skip=0&limit=500")
    expect(result).toEqual(payload)
  })

  it("throws when the response is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        json: async () => ({}),
      })),
    )

    await expect(fetchInfrastructure()).rejects.toThrow("infrastructure fetch failed")
  })
})
