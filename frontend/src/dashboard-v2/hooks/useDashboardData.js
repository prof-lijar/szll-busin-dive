import { useEffect, useState } from "react"

const BASE = "/dashboard-v2/data"

const FILES = {
  summary: "dong_summary.json",
  grid: "grid_demand.json",
  facilities: "facilities.json",
  hourly: "hourly.json",
  survey: "survey_priority.json",
}

async function getJson(name, { optional = false } = {}) {
  const res = await fetch(`${BASE}/${name}`)
  if (!res.ok) {
    if (optional) return null
    throw new Error(`${name}: HTTP ${res.status}`)
  }
  return res.json()
}

export default function useDashboardData() {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const [summary, grid, facilities, hourly, survey, boundaries, attractions, building] = await Promise.all([
          getJson(FILES.summary),
          getJson(FILES.grid),
          getJson(FILES.facilities),
          getJson(FILES.hourly),
          getJson(FILES.survey),
          getJson("dong_boundaries.geojson", { optional: true }), // grid fallback if absent
          getJson("attractions.json", { optional: true }),
          getJson("building_access.json", { optional: true }),
        ])
        if (alive) setState({ data: { summary, grid, facilities, hourly, survey, boundaries, attractions, building }, loading: false, error: null })
      } catch (e) {
        if (alive) setState({ data: null, loading: false, error: e.message })
      }
    }
    load()
    return () => {
      alive = false
    }
  }, [])

  return state
}
