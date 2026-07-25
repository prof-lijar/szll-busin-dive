/**
 * Facility analysis data — Duribal trips + infrastructure POIs.
 * Uses Vite `/api` proxy → backend :5000
 */

export async function fetchTrips({ limit = 5000 } = {}) {
  const res = await fetch(`/api/trips/replay?limit=${limit}`)
  if (!res.ok) throw new Error("trips fetch failed")
  return res.json()
}

export async function fetchInfrastructure({ skip = 0, limit = 1000 } = {}) {
  const params = new URLSearchParams({ skip: String(skip), limit: String(limit) })
  const res = await fetch(`/api/infrastructure?${params}`)
  if (!res.ok) throw new Error("infrastructure fetch failed")
  return res.json()
}
