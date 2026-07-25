import { useEffect, useMemo, useState } from "react"
import { fetchInfrastructure, fetchTrips } from "../../api/facilityAnalysisApi"
import {
  WALK_GAP_M,
  buildDestinationAnalysis,
  buildInequalityLayers,
  filterInfraByRegion,
  filterInfrastructure,
  filterTripsByRegion,
} from "../../lib/inequalityScore"
import FacilityAnalysisMap from "./FacilityAnalysisMap"
import FacilityTypeFilter from "./FacilityTypeFilter"
import RegionFilter from "./RegionFilter"
import PriorityShortlist from "./PriorityShortlist"
import { formatMessage, useLocale } from "../../i18n/LocaleContext"

function regionsFromTrips(trips) {
  const names = new Set()
  for (const t of trips ?? []) {
    const dong = String(t.destination_dong ?? "")
    const m = dong.match(/(\S+구)/)
    if (m) names.add(m[1])
  }
  return [...names]
}

export default function FacilityAnalysisView() {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage

  const [trips, setTrips] = useState([])
  const [infra, setInfra] = useState([])
  const [status, setStatus] = useState("loading")
  const [errorMsg, setErrorMsg] = useState("")

  const [facilityType, setFacilityType] = useState("toilet")
  const [region, setRegion] = useState("해운대구")
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    let cancelled = false
    setStatus("loading")
    setErrorMsg("")

    Promise.all([fetchTrips({ limit: 5000 }), fetchInfrastructure({ skip: 0, limit: 1000 })])
      .then(([tripData, infraData]) => {
        if (cancelled) return
        setTrips(Array.isArray(tripData) ? tripData : [])
        setInfra(Array.isArray(infraData) ? infraData : [])
        setStatus("success")
      })
      .catch((err) => {
        if (cancelled) return
        setErrorMsg(err?.message || "fetch failed")
        setStatus("error")
      })

    return () => {
      cancelled = true
    }
  }, [])

  const availableRegions = useMemo(() => regionsFromTrips(trips), [trips])

  const filteredTrips = useMemo(
    () => filterTripsByRegion(trips, region),
    [trips, region],
  )

  const filteredFacilities = useMemo(() => {
    const byType = filterInfrastructure(infra, facilityType)
    return filterInfraByRegion(byType, region === "all" ? "해운대구" : region)
  }, [infra, facilityType, region])

  const analysis = useMemo(
    () =>
      buildDestinationAnalysis(filteredTrips, filteredFacilities, {
        facilityType,
        walkGapM: WALK_GAP_M,
        limit: 10,
      }),
    [filteredTrips, filteredFacilities, facilityType],
  )

  const layers = useMemo(
    () =>
      buildInequalityLayers({
        trips: filteredTrips,
        facilities: filteredFacilities,
      }),
    [filteredTrips, filteredFacilities],
  )

  const selectable = useMemo(
    () => [...analysis.gaps, ...analysis.covered],
    [analysis.gaps, analysis.covered],
  )

  useEffect(() => {
    if (!selectable.length) {
      setSelectedId(null)
      return
    }
    if (!selectable.some((r) => r.id === selectedId)) {
      setSelectedId(analysis.gaps[0]?.id ?? selectable[0].id)
    }
  }, [selectable, selectedId, analysis.gaps])

  const facilityCount = filterInfrastructure(infra, facilityType).length

  const displayStatus =
    status === "success" && filteredTrips.length === 0 ? "empty" : status

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 sm:p-4">
      <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-sand)]/90 px-3 py-2 text-[11px] text-[var(--color-ink-soft)]">
        {formatMessage(
          p?.confidenceBanner ??
            "Based on Duribal destinations in data ({scope}) · {n} {type} POIs · gap if nearest > {m} m · not city-wide",
          {
            scope: availableRegions.join(", ") || "—",
            n: facilityCount,
            type: p?.facilityTypes?.[facilityType] ?? facilityType,
            m: WALK_GAP_M,
          },
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FacilityTypeFilter value={facilityType} onChange={setFacilityType} />
        <RegionFilter
          value={region}
          onChange={setRegion}
          availableRegionNames={availableRegions}
        />
      </div>

      {displayStatus === "loading" ? (
        <StatePanel message={p?.loading ?? "Loading…"} />
      ) : null}

      {displayStatus === "error" ? (
        <StatePanel
          message={p?.errorTitle ?? "Could not load data"}
          hint={errorMsg || (p?.errorHint ?? "")}
        />
      ) : null}

      {displayStatus === "empty" ? (
        <StatePanel message={p?.empty ?? "No trips in this region"} />
      ) : null}

      {displayStatus === "success" ? (
        <div className="grid min-h-0 flex-1 gap-3 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="panel flex min-h-0 flex-col rounded-2xl p-3 shadow-sm sm:p-4">
            <PriorityShortlist
              gaps={analysis.gaps}
              covered={analysis.covered}
              selectedId={selectedId}
              facilityType={facilityType}
              walkGapM={WALK_GAP_M}
              onSelect={(item) => setSelectedId(item.id)}
            />
          </article>
          <article className="panel min-h-64 overflow-hidden rounded-2xl shadow-sm xl:min-h-0">
            <FacilityAnalysisMap
              places={analysis.all}
              facilities={filteredFacilities}
              facilityType={facilityType}
              bounds={layers.bounds}
              selectedId={selectedId}
              className="min-h-64 xl:h-full"
            />
          </article>
        </div>
      ) : null}
    </div>
  )
}

function StatePanel({ message, hint }) {
  return (
    <div className="flex min-h-64 flex-1 items-center justify-center rounded-2xl bg-[#d9e8e5] px-6">
      <div className="rounded-2xl bg-white/90 px-6 py-5 text-center shadow-sm">
        <p className="text-sm font-semibold text-[var(--color-ink)]">{message}</p>
        {hint ? <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{hint}</p> : null}
      </div>
    </div>
  )
}
