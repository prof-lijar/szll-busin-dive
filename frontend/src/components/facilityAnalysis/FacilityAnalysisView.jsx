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
  const [listOpen, setListOpen] = useState(true)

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

  const bannerText = formatMessage(
    p?.confidenceBanner ??
      "Based on Duribal destinations in data ({scope}) · {n} {type} POIs · gap if nearest > {m} m · not city-wide",
    {
      scope: availableRegions.join(", ") || "—",
      n: facilityCount,
      type: p?.facilityTypes?.[facilityType] ?? facilityType,
      m: WALK_GAP_M,
    },
  )

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden bg-[#d9e8e5]">
      {displayStatus === "loading" || displayStatus === "error" || displayStatus === "empty" ? (
        <div className="absolute inset-0 z-[700] flex items-center justify-center bg-[#d9e8e5]/95 px-6">
          {displayStatus === "loading" ? (
            <StateCard message={p?.loading ?? "Loading…"} />
          ) : null}
          {displayStatus === "error" ? (
            <StateCard
              message={p?.errorTitle ?? "Could not load data"}
              hint={errorMsg || (p?.errorHint ?? "")}
            />
          ) : null}
          {displayStatus === "empty" ? (
            <StateCard message={p?.empty ?? "No trips in this region"} />
          ) : null}
        </div>
      ) : null}

      {displayStatus === "success" ? (
        <FacilityAnalysisMap
          places={analysis.all}
          facilities={filteredFacilities}
          facilityType={facilityType}
          bounds={layers.bounds}
          selectedId={selectedId}
          layoutKey={listOpen ? "open" : "closed"}
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <div className="absolute inset-0" />
      )}

      {/* Floating filters on map */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[650] flex flex-col gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2">
          <div className="flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-white/60 bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
            <FacilityTypeFilter value={facilityType} onChange={setFacilityType} />
            <RegionFilter
              value={region}
              onChange={setRegion}
              availableRegionNames={availableRegions}
            />
          </div>
        </div>
        <p className="pointer-events-none max-w-xl rounded-lg bg-black/45 px-2.5 py-1.5 text-[10px] leading-snug text-white/95 shadow-sm sm:text-[11px]">
          {bannerText}
        </p>
      </div>

      {/* Collapsed list tab (right edge) */}
      {!listOpen ? (
        <button
          type="button"
          onClick={() => setListOpen(true)}
          className="absolute top-1/2 right-0 z-[660] flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl border border-r-0 border-[var(--color-line)] bg-white/95 px-2 py-4 shadow-md backdrop-blur-sm"
          aria-label={p?.openList ?? t.expand}
          title={p?.listTitle ?? "Build here first"}
        >
          <span className="text-[10px] font-bold tracking-wide text-[var(--color-ink)] [writing-mode:vertical-rl]">
            {p?.listTitle ?? "Build here first"}
          </span>
          <span className="text-xs font-semibold text-[var(--color-sea)]">
            {analysis.gaps.length}
          </span>
        </button>
      ) : null}

      {/* Right collapsible shortlist */}
      <aside
        className={`absolute inset-y-0 right-0 z-[660] flex w-[min(100%,22rem)] flex-col border-l border-[var(--color-line)] bg-white/95 shadow-xl backdrop-blur-md transition-transform duration-300 ease-out sm:w-[22rem] ${
          listOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-line)] px-3 py-2.5">
          <p className="min-w-0 truncate text-xs font-semibold text-[var(--color-ink-soft)]">
            {formatMessage(p?.gapCount ?? "{n} gap places", { n: analysis.gaps.length })}
          </p>
          <button
            type="button"
            onClick={() => setListOpen(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
            aria-label={p?.closeList ?? t.collapse}
            title={p?.closeList ?? t.collapse}
          >
            ›
          </button>
        </div>
        <div className="min-h-0 flex-1 p-3">
          <PriorityShortlist
            gaps={analysis.gaps}
            covered={analysis.covered}
            selectedId={selectedId}
            facilityType={facilityType}
            walkGapM={WALK_GAP_M}
            onSelect={(item) => setSelectedId(item.id)}
          />
        </div>
      </aside>
    </div>
  )
}

function StateCard({ message, hint }) {
  return (
    <div className="rounded-2xl bg-white/95 px-6 py-5 text-center shadow-md">
      <p className="text-sm font-semibold text-[var(--color-ink)]">{message}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{hint}</p> : null}
    </div>
  )
}
