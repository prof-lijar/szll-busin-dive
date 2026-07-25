import { useEffect, useMemo, useState } from "react"
import {
  Accessibility,
  ArrowUpDown,
  CarFront,
  ParkingCircle,
  UtensilsCrossed,
} from "lucide-react"
import BusanMap from "../map/BusanMap"
import StatusBadge from "../ui/StatusBadge"
import FacilityFilterDropdown from "./FacilityFilterDropdown"
import RegionDropdown from "./RegionDropdown"
import ExpandableSearch from "./ExpandableSearch"
import { fetchMapPlaces } from "../../api/placesApi"
import {
  FACILITY_NEEDS,
  MAP_LAYERS,
  PLACES,
  filterPlaces,
  getRegion,
  getZone,
} from "../../data/mockData"
import {
  enumLabel,
  formatMessage,
  localizePlace,
  useLocale,
} from "../../i18n/LocaleContext"

const LAYER_ICONS = {
  restroom: Accessibility,
  elevator: ArrowUpDown,
  duribal: CarFront,
  restaurant: UtensilsCrossed,
  parking: ParkingCircle,
}

const DEFAULT_LAYERS = MAP_LAYERS.map((l) => l.id)

export default function CitizenView() {
  const { locale, t } = useLocale()
  const c = t.citizenPage
  const [regionId, setRegionId] = useState("songjeong")
  const [layers, setLayers] = useState(DEFAULT_LAYERS)
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [places, setPlaces] = useState([])
  const [loadState, setLoadState] = useState("loading")

  useEffect(() => {
    let cancelled = false
    setLoadState("loading")
    fetchMapPlaces()
      .then((rows) => {
        if (cancelled) return
        if (!rows?.length) {
          setPlaces(PLACES)
          setLoadState("mock")
          return
        }
        setPlaces(rows)
        setLoadState("api")
      })
      .catch(() => {
        if (cancelled) return
        setPlaces(PLACES)
        setLoadState("mock")
      })
    return () => {
      cancelled = true
    }
  }, [])

  const regionPlaces = useMemo(
    () => filterPlaces(places, { region: regionId }),
    [places, regionId],
  )

  const mapPlaces = useMemo(() => {
    const list = filterPlaces(regionPlaces, { types: layers })
    if (!selectedId) return list
    if (list.some((p) => p.id === selectedId)) return list
    const sel = places.find((p) => p.id === selectedId)
    return sel ? [...list, sel] : list
  }, [regionPlaces, layers, selectedId, places])

  const searchSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return places
      .filter((p) => {
        const hay = `${p.name ?? ""} ${p.address ?? ""} ${p.category ?? ""}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 8)
  }, [places, query])

  const layerCounts = useMemo(() => {
    const counts = Object.fromEntries(MAP_LAYERS.map((l) => [l.id, 0]))
    const scoped = filterPlaces(regionPlaces, { types: layers })
    for (const place of scoped) {
      if (place.type === "duribal") counts.duribal += 1
      else if (counts[place.type] != null) counts[place.type] += 1
    }
    return counts
  }, [regionPlaces, layers])

  const selectedRaw = selectedId ? places.find((p) => p.id === selectedId) : null
  const selected = localizePlace(selectedRaw, locale)
  const layerLabels = useMemo(
    () => Object.fromEntries(MAP_LAYERS.map((l) => [l.id, c.layers?.[l.id] ?? l.label])),
    [c.layers],
  )

  function selectRegion(id) {
    setRegionId(id)
    setSelectedId(null)
  }

  function selectPlace(id) {
    setSelectedId(id)
    setPanelOpen(true)
  }

  function pickFromSearch(place) {
    if (!place) return
    if (place.regionId) setRegionId(place.regionId)
    if (place.type && !layers.includes(place.type)) {
      setLayers((prev) => [...prev, place.type])
    }
    setSelectedId(place.id)
    setPanelOpen(true)
  }

  const ready = loadState === "api" || loadState === "mock"
  const loadingMsg =
    t.facilityAnalysisPage?.loading ?? c.loading ?? "데이터를 불러오는 중…"

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden bg-[#d9e8e5]">
      {loadState === "loading" ? (
        <div className="absolute inset-0 z-[700] flex items-center justify-center bg-[#d9e8e5]/95 px-6">
          <div className="rounded-2xl bg-white/95 px-6 py-5 text-center shadow-md">
            <p className="text-sm font-semibold text-[var(--color-ink)]">{loadingMsg}</p>
          </div>
        </div>
      ) : null}

      {ready ? (
        <BusanMap
          className="absolute inset-0 h-full w-full !rounded-none !border-0"
          places={mapPlaces}
          selectedId={selectedId}
          onSelectPlace={selectPlace}
          scrollWheelZoom
          showLegend={false}
          layoutKey={panelOpen ? "open" : "closed"}
          padRight={panelOpen ? 352 : 0}
        />
      ) : (
        <div className="absolute inset-0" />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[650] p-3 sm:p-4">
        <div
          className={`pointer-events-auto flex max-w-full flex-wrap items-center gap-2 ${
            panelOpen ? "sm:mr-[22rem]" : ""
          }`}
        >
          <div className="flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-white/60 bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
            <RegionDropdown value={regionId} onChange={selectRegion} />

            <FacilityFilterDropdown
              className="shrink-0"
              layers={layers}
              onChange={setLayers}
              labels={layerLabels}
              fieldLabel={c.facilityStatsLabel ?? "시설"}
              allLabel={c.regionAll ?? "전체"}
            />
          </div>
        </div>
      </div>

      {/* 시설 수 — 지도 왼쪽 아래 */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-[650]">
        <div className="pointer-events-none flex flex-nowrap items-center gap-x-3 rounded-2xl border border-white/60 bg-white/95 px-3 py-2 shadow-md backdrop-blur-sm">
          {MAP_LAYERS.map((layer) => {
            const Icon = LAYER_ICONS[layer.id]
            const label = layerLabels[layer.id]
            const count = layerCounts[layer.id] ?? 0
            return (
              <div
                key={layer.id}
                title={`${label} ${count}`}
                className="inline-flex shrink-0 items-center gap-1 text-xs text-[var(--color-ink)]"
              >
                <Icon
                  className="size-3.5 shrink-0 text-[var(--color-ink-soft)]"
                  strokeWidth={2.2}
                  aria-hidden
                />
                <span className="whitespace-nowrap font-medium text-[var(--color-ink-soft)]">
                  {label}
                </span>
                <span className="font-num font-bold">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 검색 — 지도 오른쪽 아래, 패널 열리면 살짝 왼쪽 */}
      <div
        className={`pointer-events-none absolute bottom-4 z-[650] ${
          panelOpen ? "right-[calc(22rem+1rem)] max-sm:right-4" : "right-4"
        }`}
      >
        <ExpandableSearch
          value={query}
          onChange={setQuery}
          placeholder={c.searchPlaceholder ?? "장소·주소 검색"}
          suggestions={searchSuggestions}
          onPick={pickFromSearch}
        />
      </div>

      {!panelOpen ? (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="absolute top-1/2 right-0 z-[660] flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl border border-r-0 border-[var(--color-line)] bg-white/95 px-2 py-4 shadow-md backdrop-blur-sm"
          aria-label={t.expand}
          title={c.selectedPlace}
        >
          <span className="text-[10px] font-bold tracking-wide text-[var(--color-ink)] [writing-mode:vertical-rl]">
            {c.selectedPlace}
          </span>
        </button>
      ) : null}

      <aside
        className={`absolute inset-y-0 right-0 z-[660] flex w-[min(100%,22rem)] flex-col border-l border-[var(--color-line)] bg-white/95 shadow-xl backdrop-blur-md transition-transform duration-300 ease-out sm:w-[22rem] ${
          panelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-line)] px-3 py-2.5">
          <p className="min-w-0 truncate text-xs font-semibold text-[var(--color-ink-soft)]">
            {c.selectedPlace}
          </p>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
            aria-label={t.collapse}
            title={t.collapse}
          >
            ›
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {selected ? (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
                    {enumLabel(
                      t,
                      "region",
                      selected.regionId,
                      getZone(selected.regionId)?.name ?? getRegion(selected.regionId)?.name,
                    )}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[var(--color-ink)]">
                    {selected.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{selected.address}</p>
                  <p className="text-xs text-[var(--color-ink-soft)]">
                    {enumLabel(t, "category", selected.category, selected.category)}
                    {selected.hours && selected.hours !== "—"
                      ? ` · ${formatMessage(t.common.hours, { hours: selected.hours })}`
                      : null}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
                {FACILITY_NEEDS.map((f) => (
                  <li key={f.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-[var(--color-ink-soft)]">
                      {enumLabel(t, "facilityNeed", f.id, f.label)}
                    </span>
                    <StatusBadge status={selected.facilities?.[f.id] ?? "UNKNOWN"} size="sm" />
                  </li>
                ))}
              </ul>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[var(--color-sea-deep)] px-3 py-2.5 text-white">
                  <p className="text-[10px] text-white/70">{c.demandLabel}</p>
                  <p className="font-num text-lg font-bold">{selected.duribalDemand ?? "—"}</p>
                </div>
                <div className="rounded-xl bg-[var(--color-sand)] px-3 py-2.5">
                  <p className="text-[10px] text-[var(--color-ink-soft)]">{c.walkLabel}</p>
                  <p className="font-num text-lg font-bold text-[var(--color-ink)]">
                    {selected.duribalWalkMin ?? "—"}
                    {selected.duribalWalkMin != null ? c.walkUnit : ""}
                  </p>
                </div>
              </div>

              {selected.note ? (
                <p className="mt-3 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  {selected.note}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[var(--color-ink-soft)]">{c.pickPlace}</p>
          )}
        </div>
      </aside>
    </div>
  )
}
