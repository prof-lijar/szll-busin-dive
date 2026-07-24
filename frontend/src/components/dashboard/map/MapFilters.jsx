import {
  FACILITY_TYPES,
  REGION_OPTIONS,
  TIME_OPTIONS,
  WHEELCHAIR_OPTIONS,
} from "../../../data/mapGridMock"

const selectClass =
  "h-9 rounded-lg border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"

export default function MapFilters({ filters, onChange, periodLabel }) {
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
            지역
          </span>
          <select
            className={selectClass}
            value={filters.region}
            onChange={(e) => set("region", e.target.value)}
          >
            {REGION_OPTIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-44 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            기간
          </span>
          <input
            type="text"
            readOnly
            value={periodLabel}
            className={`${selectClass} bg-[#f7faf9] text-[var(--color-ink-soft)]`}
            title="mock 기간"
          />
        </label>

        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            휠체어 유형
          </span>
          <select
            className={selectClass}
            value={filters.wheelchair}
            onChange={(e) => set("wheelchair", e.target.value)}
          >
            {WHEELCHAIR_OPTIONS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            시간대
          </span>
          <select
            className={selectClass}
            value={filters.timeSlot}
            onChange={(e) => set("timeSlot", e.target.value)}
          >
            {TIME_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          시설 유형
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
                {f.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
