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
  const [loadState, setLoadState] = useState("loading") // loading | api | mock | error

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

  const visibleLayers = useMemo(() => {
    const allOn =
      layers.length === DEFAULT_LAYERS.length &&
      DEFAULT_LAYERS.every((id) => layers.includes(id))
    if (allOn) return MAP_LAYERS
    return MAP_LAYERS.filter((l) => layers.includes(l.id))
  }, [layers])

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
    <div className="flex h-full min-h-full flex-col">
      <section className="shrink-0 border-b border-[var(--color-line)] bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              {c.heading}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{c.lead}</p>
          </div>
          {loadState === "loading" ? (
            <p className="text-xs text-[var(--color-ink-soft)]">데이터 불러오는 중…</p>
          ) : loadState === "mock" ? (
            <p className="text-xs text-[var(--color-unknown)]">API 연결 전 · mock 데이터</p>
          ) : null}
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {c.regionLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectRegion("all")}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                regionId === "all"
                  ? "bg-[var(--color-sea)] text-white"
                  : "bg-[var(--color-sand)] text-[var(--color-ink-soft)] hover:bg-[var(--color-sea-mist)]"
              }`}
            >
              {c.regionAll}
            </button>
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRegion(r.id)}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  regionId === r.id
                    ? "bg-[var(--color-sea)] text-white"
                    : "bg-[var(--color-sand)] text-[var(--color-ink-soft)] hover:bg-[var(--color-sea-mist)]"
                }`}
              >
                {enumLabel(t, "region", r.id, r.name)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {c.facilityStatsLabel ?? "시설"}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
              {visibleLayers.map((layer) => {
                const Icon = LAYER_ICONS[layer.id]
                const label = layerLabels[layer.id]
                const count = layerCounts[layer.id] ?? 0
                return (
                  <div
                    key={layer.id}
                    title={`${label} ${count}`}
                    className="inline-flex items-center gap-1.5 text-[var(--color-ink)]"
                  >
                    <Icon className="size-4 shrink-0 text-[var(--color-ink-soft)]" strokeWidth={2.2} aria-hidden />
                    <span className="text-xs text-[var(--color-ink-soft)]">{label}</span>
                    <span className="font-num text-sm font-bold">{count}</span>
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
      </section>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <BusanMap
          className="h-[min(58vh,620px)] w-full !rounded-none sm:!rounded-2xl"
          places={mapPlaces}
          selectedId={selectedId}
          onSelectPlace={selectPlace}
          focus={mapFocus}
        />

        {selected ? (
          <article className="panel rounded-2xl p-5 shadow-sm">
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

            <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
              {FACILITY_NEEDS.map((f) => (
                <li key={f.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-[var(--color-ink-soft)]">
                    {enumLabel(t, "facilityNeed", f.id, f.label)}
                  </span>
                  <StatusBadge status={selected.facilities?.[f.id] ?? "UNKNOWN"} size="sm" />
                </li>
              ))}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-sm">
              <div className="rounded-xl bg-[var(--color-sea-deep)] px-3 py-3 text-white">
                <p className="text-[10px] text-white/70">{c.demandLabel}</p>
                <p className="font-num text-xl font-bold">{selected.duribalDemand ?? "—"}</p>
              </div>
              <div className="rounded-xl bg-[var(--color-sand)] px-3 py-3">
                <p className="text-[10px] text-[var(--color-ink-soft)]">{c.walkLabel}</p>
                <p className="font-num text-xl font-bold text-[var(--color-ink)]">
                  {selected.duribalWalkMin ?? "—"}
                  {selected.duribalWalkMin != null ? c.walkUnit : ""}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--color-ink-soft)]">{selected.note}</p>
          </article>
        ) : (
          <article className="panel rounded-2xl px-5 py-6 text-sm text-[var(--color-ink-soft)] shadow-sm">
            {c.pickPlace}
          </article>
        )}
      </div>
    </div>
  )
}
