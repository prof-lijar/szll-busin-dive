import { REGIONS, TIME_SLOTS, WHEELCHAIR_TYPES } from "../../data/mockData"

const selectClass =
  "h-9 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"

export default function FilterBar({ filters, onChange, showStatus = true }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          지역
        </span>
        <select
          className={selectClass}
          value={filters.region}
          onChange={(e) => onChange({ ...filters, region: e.target.value })}
        >
          <option value="all">부산 전체</option>
          {REGIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          휠체어 유형
        </span>
        <select
          className={selectClass}
          value={filters.wheelchair}
          onChange={(e) => onChange({ ...filters, wheelchair: e.target.value })}
        >
          <option value="all">전체</option>
          {WHEELCHAIR_TYPES.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-36 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          시간대
        </span>
        <select
          className={selectClass}
          value={filters.timeSlot}
          onChange={(e) => onChange({ ...filters, timeSlot: e.target.value })}
        >
          {TIME_SLOTS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      {showStatus ? (
        <label className="flex min-w-32 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            판정
          </span>
          <select
            className={selectClass}
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value })}
          >
            <option value="all">전체</option>
            <option value="PASS">PASS</option>
            <option value="UNKNOWN">UNKNOWN</option>
            <option value="FAIL">FAIL</option>
          </select>
        </label>
      ) : null}
    </div>
  )
}
