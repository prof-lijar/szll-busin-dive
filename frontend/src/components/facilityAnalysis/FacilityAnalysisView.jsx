import { useEffect, useMemo, useState } from "react"
import { fetchInfrastructure, fetchTrips } from "../../api/facilityAnalysisApi"
import {
  WALK_GAP_M,
  FACILITY_CATEGORIES,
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
import GovernorChat from "./GovernorChat"
import { ZONES } from "../../data/mockData"
import { formatMessage, useLocale } from "../../i18n/LocaleContext"

const PANEL_WIDTH_KEY = "szll-agent-panel-width"
const PANEL_WIDTH_MIN = 280
const PANEL_WIDTH_MAX = 720
const PANEL_WIDTH_DEFAULT = 352

function clampPanelWidth(width, viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1200) {
  const maxForViewport = Math.min(PANEL_WIDTH_MAX, Math.max(PANEL_WIDTH_MIN, viewportWidth - 48))
  return Math.min(maxForViewport, Math.max(PANEL_WIDTH_MIN, Math.round(width)))
}

function readStoredPanelWidth() {
  try {
    const raw = Number(window.localStorage.getItem(PANEL_WIDTH_KEY))
    if (Number.isFinite(raw)) return clampPanelWidth(raw)
  } catch {
    /* ignore */
  }
  return PANEL_WIDTH_DEFAULT
}

function zonesFromData(trips, infra) {
  const names = new Set()
  for (const z of ZONES) {
    const hitTrip = (trips ?? []).some((t) =>
      z.match.test(`${t.destination_dong ?? ""} ${t.destination_address ?? ""}`),
    )
    const hitInfra = (infra ?? []).some((p) => z.match.test(String(p.address ?? "")))
    if (hitTrip || hitInfra) names.add(z.name)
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
  const [region, setRegion] = useState("송정동")
  const [selectedId, setSelectedId] = useState(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [preAnalysisOpen, setPreAnalysisOpen] = useState(false)
  const [panelWidth, setPanelWidth] = useState(PANEL_WIDTH_DEFAULT)
  const [resizingPanel, setResizingPanel] = useState(false)
  const [focusNonce, setFocusNonce] = useState(0)

  function selectPlace(placeOrId, options = {}) {
    const nextType = options.facilityType || placeOrId?.facilityType
    if (nextType && nextType !== facilityType) {
      setFacilityType(nextType)
    }
    const id = typeof placeOrId === "string" ? placeOrId : placeOrId?.id
    if (id) {
      setSelectedId(id)
      setFocusNonce((n) => n + 1)
    } else if (nextType) {
      setSelectedId(null)
      setFocusNonce((n) => n + 1)
    }
  }

  useEffect(() => {
    setPanelWidth(readStoredPanelWidth())
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(PANEL_WIDTH_KEY, String(panelWidth))
    } catch {
      /* ignore */
    }
  }, [panelWidth])

  useEffect(() => {
    if (!resizingPanel) return undefined

    const onMove = (event) => {
      setPanelWidth(clampPanelWidth(window.innerWidth - event.clientX))
    }
    const onUp = () => setResizingPanel(false)

    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)

    return () => {
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [resizingPanel])

  useEffect(() => {
    const onResize = () => setPanelWidth((w) => clampPanelWidth(w))
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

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

  const availableRegions = useMemo(() => zonesFromData(trips, infra), [trips, infra])

  const filteredTrips = useMemo(
    () => filterTripsByRegion(trips, region),
    [trips, region],
  )

  const analysesByType = useMemo(() => {
    const primaryTypes = FACILITY_CATEGORIES.filter((c) => c.primary).map((c) => c.id)
    const out = {}
    for (const typeId of primaryTypes) {
      const facilities = filterInfraByRegion(
        filterInfrastructure(infra, typeId),
        region,
      )
      out[typeId] = buildDestinationAnalysis(filteredTrips, facilities, {
        facilityType: typeId,
        walkGapM: WALK_GAP_M,
        limit: 10,
      })
    }
    return out
  }, [infra, filteredTrips, region])

  const filteredFacilities = useMemo(() => {
    const byType = filterInfrastructure(infra, facilityType)
    return filterInfraByRegion(byType, region)
  }, [infra, facilityType, region])

  const analysis = analysesByType[facilityType] ?? {
    gaps: [],
    covered: [],
    all: [],
    walkGapM: WALK_GAP_M,
  }

  const placesByType = useMemo(() => {
    const out = {}
    for (const [typeId, slice] of Object.entries(analysesByType)) {
      out[typeId] = slice.all ?? []
    }
    return out
  }, [analysesByType])

  const gapsByType = useMemo(() => {
    const out = {}
    for (const [typeId, slice] of Object.entries(analysesByType)) {
      out[typeId] = slice.gaps ?? []
    }
    return out
  }, [analysesByType])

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
    if (selectedId && !selectable.some((r) => r.id === selectedId)) {
      setSelectedId(null)
    }
  }, [selectable, selectedId])

  const facilityCount = filterInfrastructure(infra, facilityType).length

  const analysisContext = useMemo(() => {
    const byFacilityType = Object.entries(analysesByType).map(([typeId, slice]) => ({
      facilityType: typeId,
      facilityCount: filterInfraByRegion(
        filterInfrastructure(infra, typeId),
        region,
      ).length,
      gaps: (slice.gaps ?? []).map((g) => ({
        placeName: g.placeName,
        demandCount: g.demandCount,
        nearestM: g.nearestM,
        nearestName: g.nearestName,
        isGap: true,
        facilityType: typeId,
      })),
      covered: (slice.covered ?? []).map((g) => ({
        placeName: g.placeName,
        demandCount: g.demandCount,
        nearestM: g.nearestM,
        nearestName: g.nearestName,
        isGap: false,
        facilityType: typeId,
      })),
    }))

    const active =
      byFacilityType.find((s) => s.facilityType === facilityType) ?? byFacilityType[0]

    return {
      facilityType,
      region,
      walkGapM: WALK_GAP_M,
      facilityCount: active?.facilityCount ?? facilityCount,
      gaps: active?.gaps ?? [],
      covered: active?.covered ?? [],
      byFacilityType,
    }
  }, [analysesByType, infra, region, facilityType, facilityCount])

  // empty 전면 오버레이는 쓰지 않음 — 데이터 없으면 맵/목록만 비어 보이게
  const displayStatus = status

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
      {displayStatus === "loading" || displayStatus === "error" ? (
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
        </div>
      ) : null}

      {displayStatus === "success" ? (
        <FacilityAnalysisMap
          places={analysis.all}
          facilities={filteredFacilities}
          facilityType={facilityType}
          bounds={layers.bounds}
          selectedId={selectedId}
          focusNonce={focusNonce}
          panelWidth={panelOpen ? panelWidth : 0}
          layoutKey={panelOpen ? `open-${panelWidth}` : "closed"}
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <div className="absolute inset-0" />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[650] flex flex-col gap-2 p-3 pl-14 sm:p-4 sm:pl-16">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2">
          <div className="flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-white/60 bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
            <FacilityTypeFilter value={facilityType} onChange={setFacilityType} />
            <RegionFilter value={region} onChange={setRegion} />
          </div>
        </div>
        <p className="pointer-events-none max-w-xl rounded-lg bg-black/45 px-2.5 py-1.5 text-[10px] leading-snug text-white/95 shadow-sm sm:text-[11px]">
          {bannerText}
        </p>
      </div>

      {!panelOpen ? (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="absolute top-1/2 right-0 z-[660] flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl border border-r-0 border-[var(--color-line)] bg-white/95 px-2 py-4 shadow-md backdrop-blur-sm"
          aria-label={p?.openAgent ?? "Open Agent"}
          title={p?.agentTab ?? "Agent"}
        >
          <span className="text-[10px] font-bold tracking-wide text-[var(--color-ink)] [writing-mode:vertical-rl]">
            {p?.agentTab ?? "Agent"}
          </span>
        </button>
      ) : null}

      <aside
        style={{ width: panelWidth }}
        className={`absolute inset-y-0 right-0 z-[660] flex max-w-[calc(100%-3rem)] flex-col border-l border-[var(--color-line)] bg-white/95 shadow-xl backdrop-blur-md ${
          resizingPanel ? "" : "transition-transform duration-300 ease-out"
        } ${panelOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={p?.resizeAgent ?? "Resize Agent panel"}
          aria-valuemin={PANEL_WIDTH_MIN}
          aria-valuemax={PANEL_WIDTH_MAX}
          aria-valuenow={panelWidth}
          tabIndex={0}
          onPointerDown={(event) => {
            event.preventDefault()
            setResizingPanel(true)
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault()
              setPanelWidth((w) => clampPanelWidth(w + 16))
            } else if (event.key === "ArrowRight") {
              event.preventDefault()
              setPanelWidth((w) => clampPanelWidth(w - 16))
            }
          }}
          className={`absolute top-0 bottom-0 left-0 z-10 w-1.5 -translate-x-1/2 cursor-col-resize touch-none ${
            resizingPanel ? "bg-[var(--color-sea)]/50" : "bg-transparent hover:bg-[var(--color-sea)]/35"
          }`}
        />
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-line)] px-3 py-2.5">
          <p className="min-w-0 truncate text-sm font-bold text-[var(--color-ink)]">
            {p?.agentTab ?? "Agent"}
          </p>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
            aria-label={p?.closeAgent ?? t.collapse}
            title={p?.closeAgent ?? t.collapse}
          >
            ›
          </button>
        </div>

        {/* Pre-analysis: collapsed by default */}
        <div className="shrink-0 border-b border-[var(--color-line)]">
          <button
            type="button"
            onClick={() => setPreAnalysisOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-[var(--color-sand)]/60"
            aria-expanded={preAnalysisOpen}
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--color-ink)]">
                {p?.listTitle ?? "Build here first"}
              </p>
              <p className="truncate text-[10px] text-[var(--color-ink-soft)]">
                {formatMessage(p?.gapCount ?? "{n} gap places", { n: analysis.gaps.length })}
                {" · "}
                {p?.preAnalysisHint ?? "Fed to the agent"}
              </p>
            </div>
            <span className="text-xs font-bold text-[var(--color-ink-soft)]">
              {preAnalysisOpen ? "▾" : "▸"}
            </span>
          </button>

          {preAnalysisOpen ? (
            <div className="max-h-56 overflow-y-auto border-t border-[var(--color-line)] px-2 py-2">
              <PriorityShortlist
                gaps={analysis.gaps}
                covered={analysis.covered}
                selectedId={selectedId}
                facilityType={facilityType}
                walkGapM={WALK_GAP_M}
                compactHeader
                onSelect={(item) => selectPlace(item)}
              />
            </div>
          ) : null}
        </div>

        {displayStatus === "success" ? (
          <GovernorChat
            variant="panel"
            open
            analysisContext={analysisContext}
            places={analysis.all}
            gapPlaces={analysis.gaps}
            placesByType={placesByType}
            gapsByType={gapsByType}
            facilityType={facilityType}
            selectedId={selectedId}
            onPlaceSelect={selectPlace}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-4 text-xs text-[var(--color-ink-soft)]">
            {p?.agentWaitingData ?? "Waiting for analysis data…"}
          </div>
        )}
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
