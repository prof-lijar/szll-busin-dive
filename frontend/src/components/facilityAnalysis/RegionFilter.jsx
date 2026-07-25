import { REGIONS } from "../../data/mockData"
import { useLocale } from "../../i18n/LocaleContext"

/** Only regions that appear in live trip data (+ all). */
export default function RegionFilter({ value, onChange, availableRegionNames = [] }) {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage

  const options =
    availableRegionNames.length > 0
      ? REGIONS.filter((r) => availableRegionNames.some((n) => n.includes(r.name) || r.name.includes(n)))
      : REGIONS.filter((r) => r.id === "haeundae")

  return (
    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-white px-2 py-1.5 text-xs shadow-sm">
      <span className="font-semibold text-[var(--color-ink-soft)]">{p?.regionLabel ?? "Region"}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="max-w-36 border-0 bg-transparent text-xs font-semibold text-[var(--color-ink)] outline-none"
      >
        <option value="all">{p?.regionAll ?? "All (in data)"}</option>
        {options.map((r) => (
          <option key={r.id} value={r.name}>
            {r.name}
          </option>
        ))}
      </select>
    </label>
  )
}
