import {
  FACILITY_TYPES,
  REGION_OPTIONS,
  TIME_OPTIONS,
  WHEELCHAIR_OPTIONS,
} from "../../../data/mapGridMock"
import { enumLabel, useLocale } from "../../../i18n/LocaleContext"

const selectClass =
  "h-9 rounded-lg border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"

export default function MapFilters({ filters, onChange, periodLabel }) {
  const { t } = useLocale()

  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  function toggleFacility(id) {
    const setTypes = new Set(filters.facilityTypes)
    if (setTypes.has(id)) setTypes.delete(id)
    else setTypes.add(id)
    onChange({ ...filters, facilityTypes: [...setTypes] })
  }

  return (
    <section className="panel rounded-2xl p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-36 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {t.common.region}
          </span>
          <select
            className={selectClass}
            value={filters.region}
            onChange={(e) => set("region", e.target.value)}
          >
            {REGION_OPTIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {enumLabel(t, "region", r.id, r.label)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-44 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {t.common.period}
          </span>
          <input
            type="text"
            readOnly
            value={periodLabel}
            className={`${selectClass} bg-[#f7faf9] text-[var(--color-ink-soft)]`}
            title={t.common.periodMock}
          />
        </label>

        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {t.common.wheelchairType}
          </span>
          <select
            className={selectClass}
            value={filters.wheelchair}
            onChange={(e) => set("wheelchair", e.target.value)}
          >
            {WHEELCHAIR_OPTIONS.map((w) => (
              <option key={w.id} value={w.id}>
                {enumLabel(t, "wheelchairShort", w.id, w.label)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {t.common.timeSlot}
          </span>
          <select
            className={selectClass}
            value={filters.timeSlot}
            onChange={(e) => set("timeSlot", e.target.value)}
          >
            {TIME_OPTIONS.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {enumLabel(t, "timeSlotShort", slot.id, slot.label)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          {t.common.facilityType}
        </p>
        <div className="flex flex-wrap gap-2">
          {FACILITY_TYPES.map((f) => {
            const on = filters.facilityTypes.includes(f.id)
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleFacility(f.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  on
                    ? "bg-[var(--color-sea)] text-white"
                    : "bg-white text-[var(--color-ink-soft)] ring-1 ring-[var(--color-line)]"
                }`}
              >
                {enumLabel(t, "facilityMap", f.id, f.label)}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
