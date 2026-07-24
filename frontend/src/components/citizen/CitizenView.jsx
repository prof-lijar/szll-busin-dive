import { useMemo, useState } from "react"
import BusanMap from "../map/BusanMap"
import StatusBadge from "../ui/StatusBadge"
import {
  FACILITY_NEEDS,
  ORIGINS,
  PLACES,
  WHEELCHAIR_TYPES,
  filterPlaces,
  getRegion,
  restaurantsOnly,
  supportNear,
} from "../../data/mockData"
import {
  enumLabel,
  formatMessage,
  localizeOrigin,
  localizePlace,
  useLocale,
} from "../../i18n/LocaleContext"

export default function CitizenView() {
  const { locale, t } = useLocale()
  const c = t.citizenPage
  const [wheelchair, setWheelchair] = useState("power")
  const [needs, setNeeds] = useState(["stepFree", "restroom"])
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState("p1")
  const [originId, setOriginId] = useState("o3")
  const [previewOpen, setPreviewOpen] = useState(false)
  const [verifyRequested, setVerifyRequested] = useState(false)
  const [callToast, setCallToast] = useState(false)
  const [layerTypes, setLayerTypes] = useState(["restaurant", "restroom", "parking", "charging"])

  const restaurants = useMemo(
    () =>
      filterPlaces(restaurantsOnly(PLACES), {
        wheelchair,
        needs,
        query,
      }),
    [wheelchair, needs, query],
  )

  const mapPlaces = useMemo(() => {
    const support = PLACES.filter((p) => layerTypes.includes(p.type) && p.type !== "restaurant")
    const restos = layerTypes.includes("restaurant") ? restaurants : []
    // Always include selected destination even if filtered out for visibility
    const selected = PLACES.find((p) => p.id === selectedId)
    const merged = [...restos, ...support]
    if (selected && !merged.some((p) => p.id === selected.id)) merged.push(selected)
    return merged
  }, [restaurants, layerTypes, selectedId])

  const destinationRaw = PLACES.find((p) => p.id === selectedId) ?? restaurants[0] ?? null
  const destination = localizePlace(destinationRaw, locale)
  const origin = localizeOrigin(
    ORIGINS.find((o) => o.id === originId),
    locale,
  )
  const nearby = supportNear(destinationRaw)

  function toggleNeed(id) {
    setNeeds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function toggleLayer(type) {
    setLayerTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    )
  }

  function selectPlace(id) {
    setSelectedId(id)
    setPreviewOpen(false)
    setVerifyRequested(false)
  }

  function handleCallDuribal() {
    setCallToast(true)
    window.setTimeout(() => setCallToast(false), 2600)
  }

  function pickAlternative() {
    const next = restaurants.find((p) => p.id !== destination?.id && p.status === "PASS")
    if (next) selectPlace(next.id)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      {/* F04 prefs + search */}
      <section className="panel rounded-2xl p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-sea)] uppercase">
              {c.eyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              {c.heading}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{c.lead}</p>
          </div>
          <label className="w-full max-w-md">
            <span className="mb-1 block text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
              {c.searchLabel}
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-[var(--color-line)] bg-white px-4 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
              {c.wheelchairLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {WHEELCHAIR_TYPES.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWheelchair(w.id)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                    wheelchair === w.id
                      ? "bg-[var(--color-sea)] text-white"
                      : "bg-[var(--color-sand)] text-[var(--color-ink-soft)] hover:bg-[var(--color-sea-mist)]"
                  }`}
                >
                  {enumLabel(t, "wheelchair", w.id, w.label)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
              {c.needsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {FACILITY_NEEDS.map((f) => {
                const on = needs.includes(f.id)
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleNeed(f.id)}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                      on
                        ? "bg-[var(--color-sea-deep)] text-white"
                        : "bg-white text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]"
                    }`}
                  >
                    {enumLabel(t, "facilityNeed", f.id, f.label)}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "restaurant", label: c.layerRestaurant },
              { id: "restroom", label: c.layerRestroom },
              { id: "parking", label: c.layerParking },
              { id: "charging", label: c.layerCharging },
            ].map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => toggleLayer(layer.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  layerTypes.includes(layer.id)
                    ? "bg-[var(--color-sea-mist)] text-[var(--color-sea-deep)]"
                    : "bg-white/70 text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]"
                }`}
              >
                {layer.label}
              </button>
            ))}
            <span className="self-center text-xs text-[var(--color-ink-soft)]">
              {formatMessage(c.resultCount, { count: restaurants.length, markers: mapPlaces.length })}
            </span>
          </div>

          <BusanMap
            className="h-[min(62vh,640px)] w-full"
            places={mapPlaces}
            selectedId={destination?.id}
            onSelectPlace={selectPlace}
            origin={origin}
            destination={destination}
          />

          <article className="panel rounded-2xl p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{c.destinations}</h3>
              <span className="font-num text-sm font-semibold text-[var(--color-ink-soft)]">
                {restaurants.length}
              </span>
            </div>
            <ul className="flex gap-2 overflow-x-auto pb-1">
              {restaurants.map((place) => {
                const loc = localizePlace(place, locale)
                return (
                <li key={place.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => selectPlace(place.id)}
                    className={`w-52 rounded-xl border px-3 py-2 text-left transition ${
                      destination?.id === place.id
                        ? "border-[var(--color-sea)] bg-[var(--color-sea-mist)]"
                        : "border-[var(--color-line)] bg-white/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-ink)]">{loc.name}</span>
                      <StatusBadge status={place.status} size="sm" />
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[var(--color-ink-soft)]">
                      {loc.address}
                    </p>
                  </button>
                </li>
                )
              })}
              {restaurants.length === 0 ? (
                <li className="rounded-xl bg-[var(--color-sand)] px-4 py-3 text-sm text-[var(--color-ink-soft)]">
                  {c.noResults}
                </li>
              ) : null}
            </ul>
          </article>
        </div>

        <div className="flex min-h-0 flex-col gap-4">
          {destination ? (
            <>
              <article className="panel rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
                      {c.selectedPlace} ·{" "}
                      {enumLabel(
                        t,
                        "region",
                        destination.regionId,
                        getRegion(destination.regionId)?.name,
                      )}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[var(--color-ink)]">
                      {destination.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{destination.address}</p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      {enumLabel(t, "category", destination.category, destination.category)} ·{" "}
                      {formatMessage(t.common.hours, { hours: destination.hours })}
                    </p>
                  </div>
                  <StatusBadge status={destination.status} />
                </div>

                <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
                  {FACILITY_NEEDS.map((f) => (
                    <li key={f.id} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="text-[var(--color-ink-soft)]">
                        {enumLabel(t, "facilityNeed", f.id, f.label)}
                      </span>
                      <StatusBadge status={destination.facilities[f.id] ?? "UNKNOWN"} size="sm" />
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  {destination.note}
                </p>
              </article>

              <article className="panel rounded-2xl p-4 shadow-sm">
                <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{c.nearby}</h3>
                <ul className="mt-3 space-y-2">
                  {nearby.length === 0 ? (
                    <li className="rounded-xl bg-[var(--color-sand)] px-3 py-3 text-sm text-[var(--color-ink-soft)]">
                      {c.nearbyEmpty}
                    </li>
                  ) : (
                    nearby.map((s) => {
                      const loc = localizePlace(s, locale)
                      return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => selectPlace(s.id)}
                          className="flex w-full items-center justify-between rounded-xl bg-[var(--color-sand)] px-3 py-2 text-left text-sm"
                        >
                          <span>
                            <span className="font-semibold text-[var(--color-ink)]">{loc.name}</span>
                            <span className="mt-0.5 block text-[11px] text-[var(--color-ink-soft)]">
                              {enumLabel(t, "category", s.category, s.category)}
                            </span>
                          </span>
                          <StatusBadge status={s.status} size="sm" />
                        </button>
                      </li>
                      )
                    })
                  )}
                </ul>
              </article>

              <article className="panel rounded-2xl p-4 shadow-sm">
                <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{c.previewTitle}</h3>
                <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{c.previewHint}</p>

                <label className="mt-3 block">
                  <span className="mb-1 block text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
                    {c.originLabel}
                  </span>
                  <select
                    value={originId}
                    onChange={(e) => setOriginId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)]"
                  >
                    {ORIGINS.map((o) => {
                      const loc = localizeOrigin(o, locale)
                      return (
                      <option key={o.id} value={o.id}>
                        {loc.name} · {loc.address}
                      </option>
                      )
                    })}
                  </select>
                </label>

                <div className="mt-3 rounded-xl bg-[var(--color-sea-deep)] p-4 text-white">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-white/70 uppercase">
                    {c.destLabel}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold">{destination.name}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-lg bg-white/10 px-3 py-2">
                      <p className="text-[10px] text-white/70">{c.demandLabel}</p>
                      <p className="font-num text-xl font-bold">{destination.duribalDemand ?? "—"}</p>
                    </div>
                    <div className="rounded-lg bg-white/10 px-3 py-2">
                      <p className="text-[10px] text-white/70">{c.walkLabel}</p>
                      <p className="font-num text-xl font-bold">
                        {destination.duribalWalkMin ?? "—"}
                        {c.walkUnit}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-white/75">{c.demandNote}</p>
                </div>

                {previewOpen ? (
                  <div className="mt-3 rounded-xl border border-dashed border-[var(--color-sea)] bg-[var(--color-sea-mist)] px-3 py-3 text-sm">
                    <p className="font-semibold text-[var(--color-sea-deep)]">{c.previewBox}</p>
                    <p className="mt-1 text-[var(--color-ink-soft)]">
                      {origin?.name} → {destination.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
                      {c.accessSummary}: <strong>{destination.status}</strong> ·{" "}
                      <span className="font-num">
                        {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
                      </span>
                    </p>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="rounded-xl bg-[var(--color-sea)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-sea-deep)]"
                  >
                    {c.previewCta}
                  </button>
                  <button
                    type="button"
                    onClick={pickAlternative}
                    className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] ring-1 ring-[var(--color-line)]"
                  >
                    {c.altCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyRequested(true)}
                    className="rounded-xl bg-[var(--color-unknown-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--color-unknown)]"
                  >
                    {c.verifyCta}
                  </button>
                  <button
                    type="button"
                    onClick={handleCallDuribal}
                    className="rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    {c.callCta}
                  </button>
                </div>

                {verifyRequested ? (
                  <p className="mt-2 text-sm font-medium text-[var(--color-pass)]">{c.verifyQueued}</p>
                ) : null}
                {callToast ? (
                  <p className="mt-2 text-sm font-medium text-[var(--color-accent)]">{c.callToast}</p>
                ) : null}
              </article>
            </>
          ) : (
            <article className="panel flex min-h-64 items-center justify-center rounded-2xl p-6 text-sm text-[var(--color-ink-soft)] shadow-sm">
              {c.pickPlace}
            </article>
          )}
        </div>
      </section>
    </div>
  )
}
