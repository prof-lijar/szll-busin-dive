import { useMemo, useState } from "react"
import BusanMap from "../map/BusanMap"
import DetailPanel from "./DetailPanel"
import FilterBar from "../ui/FilterBar"
import StatCard from "../ui/StatCard"
import BarChart from "../ui/BarChart"
import SegmentChart from "../ui/SegmentChart"
import StatusBadge from "../ui/StatusBadge"
import {
  DURIBAL_STATS,
  HOURLY_DEMAND,
  PLACES,
  STATUS_BREAKDOWN,
  WHEELCHAIR_DEMAND,
  filterPlaces,
  getPlace,
  restaurantsOnly,
} from "../../data/mockData"
import { enumLabel, formatMessage, localizePlace, useLocale } from "../../i18n/LocaleContext"

const initialFilters = {
  region: "all",
  wheelchair: "all",
  timeSlot: "all",
  status: "all",
}

export default function DashboardView() {
  const { locale, t } = useLocale()
  const d = t.demandPage
  const [filters, setFilters] = useState(initialFilters)
  const [selectedPlaceId, setSelectedPlaceId] = useState("p1")

  const filtered = useMemo(
    () => filterPlaces(restaurantsOnly(PLACES), filters),
    [filters],
  )
  const mapPlaces = useMemo(() => {
    const support = PLACES.filter((p) => p.type !== "restaurant")
    return [...filtered, ...support]
  }, [filtered])

  const selectedPlace = getPlace(selectedPlaceId)
  const passCount = filtered.filter((p) => p.status === "PASS").length
  const unknownCount = filtered.filter((p) => p.status === "UNKNOWN").length
  const failCount = filtered.filter((p) => p.status === "FAIL").length

  const statusSegments = useMemo(
    () =>
      STATUS_BREAKDOWN.map((s) => ({
        ...s,
        count: filtered.filter((p) => p.status === s.status).length,
      })),
    [filtered],
  )

  return (
    <div className="flex h-full flex-col gap-4">
      <section className="panel rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--color-ink)]">
              {d.heading}
            </h2>
            <p className="text-sm text-[var(--color-ink-soft)]">{d.lead}</p>
          </div>
          <FilterBar filters={filters} onChange={setFilters} />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label={d.completed}
          value={DURIBAL_STATS.completedTrips.toLocaleString()}
          hint={d.completedHint}
          tone="sea"
        />
        <StatCard
          label={d.cancel}
          value={DURIBAL_STATS.cancelCount}
          hint={d.cancelHint}
          tone="accent"
        />
        <StatCard
          label={d.peak}
          value={formatMessage(t.common.peakHour, { h: DURIBAL_STATS.peakHour })}
          hint={d.peakHint}
          tone="default"
        />
        <StatCard
          label={d.placePass}
          value={`${passCount}`}
          hint={`UNKNOWN ${unknownCount} · FAIL ${failCount}`}
          tone="pass"
        />
      </section>

      <section className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[1.4fr_0.85fr]">
        <div className="flex min-h-0 flex-col gap-4">
          <BusanMap
            className="h-[min(58vh,600px)] w-full"
            places={mapPlaces}
            selectedId={selectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            destination={selectedPlace}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <article className="panel rounded-2xl p-4 shadow-sm">
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{d.hourly}</h3>
              <p className="mb-3 text-xs text-[var(--color-ink-soft)]">{d.hourlyHint}</p>
              <BarChart data={HOURLY_DEMAND} unit={d.unitCount} />
            </article>
            <article className="panel rounded-2xl p-4 shadow-sm">
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{d.wheelchair}</h3>
              <p className="mb-3 text-xs text-[var(--color-ink-soft)]">{d.wheelchairHint}</p>
              <BarChart
                data={WHEELCHAIR_DEMAND.map((item, index) => ({
                  ...item,
                  label: enumLabel(
                    t,
                    "wheelchairShort",
                    ["manual", "power", "scooter"][index],
                    item.label,
                  ),
                }))}
                unit="%"
              />
            </article>
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-4">
          <div className="min-h-[280px] flex-1">
            <DetailPanel place={selectedPlace} />
          </div>

          <article className="panel rounded-2xl p-4 shadow-sm">
            <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{d.statusDist}</h3>
            <p className="mb-3 text-xs text-[var(--color-ink-soft)]">{d.statusHint}</p>
            <SegmentChart segments={statusSegments} />
          </article>

          <article className="panel rounded-2xl p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{d.listTitle}</h3>
              <span className="font-num text-xs text-[var(--color-ink-soft)]">{filtered.length}</span>
            </div>
            <ul className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {filtered.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedPlaceId(place.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      selectedPlaceId === place.id
                        ? "border-[var(--color-sea)] bg-[var(--color-sea-mist)]"
                        : "border-[var(--color-line)] bg-white/70 hover:border-[var(--color-sea)]/50"
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-semibold text-[var(--color-ink)]">
                        {localizePlace(place, locale).name}
                      </span>
                      <span className="text-[11px] text-[var(--color-ink-soft)]">
                        {formatMessage(d.demandLine, {
                          n: place.duribalDemand,
                          category: enumLabel(t, "category", place.category, place.category),
                        })}
                      </span>
                    </span>
                    <StatusBadge status={place.status} size="sm" />
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </div>
  )
}
