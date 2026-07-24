import { REGIONS, TIME_SLOTS, WHEELCHAIR_TYPES } from "../../data/mockData"
import { enumLabel, useLocale } from "../../i18n/LocaleContext"

const selectClass =
  "h-9 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"

export default function FilterBar({ filters, onChange, showStatus = true }) {
  const { t } = useLocale()

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          {t.common.region}
        </span>
        <select
          className={selectClass}
          value={filters.region}
          onChange={(e) => onChange({ ...filters, region: e.target.value })}
        >
          <option value="all">{t.enums.busanAll}</option>
          {REGIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {enumLabel(t, "region", r.id, r.name)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          {t.common.wheelchairType}
        </span>
        <select
          className={selectClass}
          value={filters.wheelchair}
          onChange={(e) => onChange({ ...filters, wheelchair: e.target.value })}
        >
          <option value="all">{t.enums.all}</option>
          {WHEELCHAIR_TYPES.map((w) => (
            <option key={w.id} value={w.id}>
              {enumLabel(t, "wheelchair", w.id, w.label)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          {t.common.timeSlot}
        </span>
        <select
          className={selectClass}
          value={filters.timeSlot}
          onChange={(e) => onChange({ ...filters, timeSlot: e.target.value })}
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {enumLabel(t, "timeSlot", slot.id, slot.label)}
            </option>
          ))}
        </select>
      </label>

      {showStatus ? (
        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {t.common.status}
          </span>
          <select
            className={selectClass}
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value })}
          >
            <option value="all">{t.enums.all}</option>
            <option value="PASS">PASS</option>
            <option value="UNKNOWN">UNKNOWN</option>
            <option value="FAIL">FAIL</option>
          </select>
        </label>
      ) : null}
    </div>
  )
}
