import StatusBadge from "../ui/StatusBadge"
import { FACILITY_NEEDS, getRegion } from "../../data/mockData"
import { enumLabel, formatMessage, localizePlace, useLocale } from "../../i18n/LocaleContext"

export default function DetailPanel({ place }) {
  const { locale, t } = useLocale()
  const d = t.detail

  if (!place) {
    return (
      <aside className="panel flex h-full flex-col justify-center rounded-2xl p-6 text-center shadow-sm">
        <p className="font-display text-lg font-bold text-[var(--color-ink)]">{d.title}</p>
        <p className="mt-2 whitespace-pre-line text-sm text-[var(--color-ink-soft)]">{d.empty}</p>
      </aside>
    )
  }

  const loc = localizePlace(place, locale)
  const region = getRegion(place.regionId)
  const regionName = enumLabel(t, "region", place.regionId, region?.name)
  const category = enumLabel(t, "category", place.category, place.category)

  return (
    <aside className="panel flex h-full flex-col rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
            {regionName} · {category}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold leading-tight text-[var(--color-ink)]">
            {loc.name}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{loc.address}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">
            {formatMessage(t.common.hours, { hours: loc.hours })}
          </p>
        </div>
        <StatusBadge status={place.status} />
      </div>

      <p className="mt-3 rounded-xl bg-[var(--color-sand)] px-3 py-2 text-sm text-[var(--color-ink-soft)]">
        {loc.note}
      </p>

      {place.facilities ? (
        <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/70 px-3">
          {FACILITY_NEEDS.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-[var(--color-ink-soft)]">
                {enumLabel(t, "facilityNeed", f.id, f.label)}
              </span>
              <StatusBadge status={place.facilities[f.id] ?? "UNKNOWN"} size="sm" />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4 rounded-xl bg-[var(--color-sea-deep)] p-4 text-white">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-white/70 uppercase">
          {d.demandTitle}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[10px] text-white/70">{d.completedDemand}</p>
            <p className="font-num text-2xl font-bold">{place.duribalDemand ?? "—"}</p>
          </div>
          <div>
            <p className="text-[10px] text-white/70">{d.walkAfter}</p>
            <p className="font-num text-2xl font-bold">
              {place.duribalWalkMin == null
                ? "—"
                : formatMessage(t.common.minutes, { n: place.duribalWalkMin })}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-auto pt-4 text-xs text-[var(--color-ink-soft)]">
        {t.common.coords}{" "}
        <span className="font-num">
          {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
        </span>
        {" · "}
        {formatMessage(t.common.verifiedAt, {
          date: place.verifiedAt ?? t.common.unverified,
        })}
      </p>
    </aside>
  )
}
