import { useMemo, useState } from "react"
import {
  Accessibility,
  BatteryCharging,
  CarFront,
  ParkingCircle,
  UtensilsCrossed,
} from "lucide-react"
import BusanMap from "../map/BusanMap"
import StatusBadge from "../ui/StatusBadge"
import {
  FACILITY_NEEDS,
  MAP_LAYERS,
  PLACES,
  REGIONS,
  filterPlaces,
  getRegion,
  regionFacilityStats,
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

  const mapPlaces = useMemo(() => {
    return filterPlaces(PLACES, {
      region: regionId,
      types: layers,
    })
  }, [regionId, layers])

  const stats = useMemo(
    () => regionFacilityStats(PLACES, regionId === "all" ? null : regionId),
    [regionId],
  )

  const selectedRaw = selectedId ? PLACES.find((p) => p.id === selectedId) : null
  const selected = localizePlace(selectedRaw, locale)
  const regionMeta = regionId !== "all" ? getRegion(regionId) : null

  const mapFocus = useMemo(() => {
    if (selectedRaw) return { lat: selectedRaw.lat, lng: selectedRaw.lng, zoom: 14 }
    if (mapPlaces.length === 0) return null
    const lat = mapPlaces.reduce((s, p) => s + p.lat, 0) / mapPlaces.length
    const lng = mapPlaces.reduce((s, p) => s + p.lng, 0) / mapPlaces.length
    return { lat, lng, zoom: regionId === "all" ? 12 : 13 }
  }, [selectedRaw, mapPlaces, regionId])

  function toggleLayer(id) {
    setLayers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  function selectRegion(id) {
    setRegionId(id)
    setSelectedId(null)
  }

  function selectPlace(id) {
    setSelectedId(id)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <section className="panel rounded-2xl p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-sea)] uppercase">
              {c.eyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              {c.heading}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{c.lead}</p>
          </div>
          <p className="text-sm text-[var(--color-ink-soft)]">
            {formatMessage(c.markerCount, { count: mapPlaces.length })}
          </p>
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
            {c.needsLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {MAP_LAYERS.map((layer) => {
              const on = layers.includes(layer.id)
              const Icon = LAYER_ICONS[layer.id]
              const label = c.layers?.[layer.id] ?? layer.label
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => toggleLayer(layer.id)}
                  title={label}
                  aria-label={label}
                  aria-pressed={on}
                  className={`inline-flex size-11 items-center justify-center rounded-xl transition ${
                    on
                      ? "bg-[var(--color-sea-deep)] text-white shadow-sm"
                      : "bg-white text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)] hover:bg-[var(--color-sand)]"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={2.2} aria-hidden />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <BusanMap
        className="h-[min(58vh,620px)] w-full"
        places={mapPlaces}
        selectedId={selectedId}
        onSelectPlace={selectPlace}
        focus={mapFocus}
      />

      {regionId !== "all" && regionMeta ? (
        <article className="panel rounded-2xl p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
                {c.regionSummary}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[var(--color-ink)]">
                {enumLabel(t, "region", regionMeta.id, regionMeta.name)}
              </h3>
              <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{c.regionSummaryLead}</p>
            </div>
            <p className="font-num text-sm font-semibold text-[var(--color-ink-soft)]">
              {formatMessage(c.placeTotal, { count: stats.total })}
            </p>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {MAP_LAYERS.map((layer) => {
              const Icon = LAYER_ICONS[layer.id]
              const label = c.layers?.[layer.id] ?? layer.label
              const value =
                layer.id === "duribal" ? stats.duribalHotspots : stats[layer.id] ?? 0
              return (
                <li
                  key={layer.id}
                  className="flex items-center gap-3 rounded-xl bg-[var(--color-sand)] px-3 py-3"
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-white text-[var(--color-sea-deep)]">
                    <Icon className="size-5" strokeWidth={2.2} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[11px] text-[var(--color-ink-soft)]">{label}</span>
                    <span className="font-num text-lg font-bold text-[var(--color-ink)]">
                      {formatMessage(c.countUnit, { count: value })}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </article>
      ) : null}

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
                {enumLabel(t, "category", selected.category, selected.category)} ·{" "}
                {formatMessage(t.common.hours, { hours: selected.hours })}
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
                <StatusBadge status={selected.facilities[f.id] ?? "UNKNOWN"} size="sm" />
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
                {c.walkUnit}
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
  )
}
