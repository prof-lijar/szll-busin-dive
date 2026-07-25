import { useEffect, useMemo, useState } from "react"
import {
  Accessibility,
  BatteryCharging,
  CarFront,
  ParkingCircle,
  UtensilsCrossed,
} from "lucide-react"
import BusanMap from "../map/BusanMap"
import StatusBadge from "../ui/StatusBadge"
import FacilityFilterDropdown from "./FacilityFilterDropdown"
import { fetchMapPlaces } from "../../api/placesApi"
import {
  FACILITY_NEEDS,
  MAP_LAYERS,
  PLACES,
  REGIONS,
  filterPlaces,
  getRegion,
} from "../../data/mockData"
import {
  enumLabel,
  formatMessage,
  localizePlace,
  useLocale,
} from "../../i18n/LocaleContext"

const LAYER_ICONS = {
  restroom: Accessibility,
  duribal: CarFront,
  restaurant: UtensilsCrossed,
  parking: ParkingCircle,
  charging: BatteryCharging,
}

const DEFAULT_LAYERS = MAP_LAYERS.map((l) => l.id)

export default function CitizenView() {
  const { locale, t } = useLocale()
  const c = t.citizenPage
  const [regionId, setRegionId] = useState("all")
  const [layers, setLayers] = useState(DEFAULT_LAYERS)
  const [selectedId, setSelectedId] = useState(null)
  const [places, setPlaces] = useState(PLACES)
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
    return filterPlaces(regionPlaces, { types: layers })
  }, [regionPlaces, layers])

  const layerCounts = useMemo(() => {
    const counts = Object.fromEntries(MAP_LAYERS.map((l) => [l.id, 0]))
    for (const place of mapPlaces) {
      if (place.type === "duribal") counts.duribal += 1
      else if (counts[place.type] != null) counts[place.type] += 1
    }
    return counts
  }, [mapPlaces])

  const selectedRaw = selectedId ? places.find((p) => p.id === selectedId) : null
  const selected = localizePlace(selectedRaw, locale)
  const layerLabels = useMemo(
    () => Object.fromEntries(MAP_LAYERS.map((l) => [l.id, c.layers?.[l.id] ?? l.label])),
    [c.layers],
  )

  const mapFocus = useMemo(() => {
    if (selectedRaw) return { lat: selectedRaw.lat, lng: selectedRaw.lng, zoom: 14 }
    if (mapPlaces.length === 0) return null
    const lat = mapPlaces.reduce((s, p) => s + p.lat, 0) / mapPlaces.length
    const lng = mapPlaces.reduce((s, p) => s + p.lng, 0) / mapPlaces.length
    return { lat, lng, zoom: regionId === "all" ? 12 : 13 }
  }, [selectedRaw, mapPlaces, regionId])

  function selectRegion(id) {
    setRegionId(id)
    setSelectedId(null)
  }

  function selectPlace(id) {
    setSelectedId(id)
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 sm:p-4 lg:p-5">
      {/* 지도 박스 — UI는 이 박스 안 위에 오버레이 */}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[#d9e8e5] shadow-sm">
        <BusanMap
          className="absolute inset-0 h-full w-full !rounded-none !border-0"
          places={mapPlaces}
          selectedId={selectedId}
          onSelectPlace={selectPlace}
          focus={mapFocus}
          scrollWheelZoom
          showLegend={false}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1100] p-3 sm:p-4">
          <div className="pointer-events-auto rounded-xl border border-white/50 bg-white/80 px-3 py-3 shadow-md backdrop-blur-md sm:px-4">
            {loadState === "loading" || loadState === "mock" ? (
              <p className="mb-2 text-[11px] text-[var(--color-ink-soft)]">
                {loadState === "loading" ? "데이터 불러오는 중…" : "API 연결 전 · mock"}
              </p>
            ) : null}

            <div>
              <p className="mb-1 text-[10px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
                {c.regionLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => selectRegion("all")}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    regionId === "all"
                      ? "bg-[var(--color-sea)] text-white"
                      : "bg-white/95 text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]"
                  }`}
                >
                  {c.regionAll}
                </button>
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => selectRegion(r.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      regionId === r.id
                        ? "bg-[var(--color-sea)] text-white"
                        : "bg-white/95 text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]"
                    }`}
                  >
                    {enumLabel(t, "region", r.id, r.name)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2.5">
              <p className="mb-1 text-[10px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
                {c.facilityStatsLabel ?? "시설"}
              </p>
              <div className="flex items-center gap-2">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                  {MAP_LAYERS.map((layer) => {
                    const Icon = LAYER_ICONS[layer.id]
                    const label = layerLabels[layer.id]
                    const count = layerCounts[layer.id] ?? 0
                    return (
                      <div
                        key={layer.id}
                        title={`${label} ${count}`}
                        className="inline-flex items-center gap-1 text-[var(--color-ink)]"
                      >
                        <Icon
                          className="size-3.5 shrink-0 text-[var(--color-ink-soft)]"
                          strokeWidth={2.2}
                          aria-hidden
                        />
                        <span className="text-[11px] text-[var(--color-ink-soft)]">{label}</span>
                        <span className="font-num text-xs font-bold">{count}</span>
                      </div>
                    )
                  })}
                </div>
                <FacilityFilterDropdown
                  className="shrink-0"
                  layers={layers}
                  onChange={setLayers}
                  labels={layerLabels}
                  allLabel={c.regionAll}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 상세는 지도 박스 아래 */}
      {selected ? (
        <article className="panel shrink-0 rounded-2xl p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
                {c.selectedPlace} ·{" "}
                {enumLabel(t, "region", selected.regionId, getRegion(selected.regionId)?.name)}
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

          <ul className="mt-3 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
            {FACILITY_NEEDS.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-[var(--color-ink-soft)]">
                  {enumLabel(t, "facilityNeed", f.id, f.label)}
                </span>
                <StatusBadge status={selected.facilities?.[f.id] ?? "UNKNOWN"} size="sm" />
              </li>
            ))}
          </ul>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-sm">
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
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">{selected.note}</p>
          ) : null}
        </article>
      ) : (
        <p className="shrink-0 rounded-xl bg-white/80 px-4 py-3 text-center text-sm text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]">
          {c.pickPlace}
        </p>
      )}
    </div>
  )
}
