import { FACILITY_CATEGORIES } from "../../lib/inequalityScore"
import { useLocale } from "../../i18n/LocaleContext"

export default function FacilityTypeFilter({ value, onChange }) {
  const { t } = useLocale()
  const labels = t.facilityAnalysisPage?.facilityTypes ?? {}
  const primary = FACILITY_CATEGORIES.filter((c) => c.primary)
  const secondary = FACILITY_CATEGORIES.filter((c) => !c.primary)

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {primary.map((cat) => {
        const active = value === cat.id
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onChange(cat.id)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold shadow-sm transition ${
              active
                ? "bg-[var(--color-sea)] text-white shadow-none"
                : "bg-white text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)]"
            }`}
          >
            {labels[cat.id] ?? cat.id}
          </button>
        )
      })}
      <span className="mx-0.5 text-[10px] text-[var(--color-ink-soft)]/50">|</span>
      {secondary.map((cat) => {
        const active = value === cat.id
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onChange(cat.id)}
            className={`rounded-lg px-2 py-1.5 text-[11px] font-medium shadow-sm transition ${
              active
                ? "bg-[var(--color-sea)] text-white shadow-none"
                : "bg-white text-[var(--color-ink-soft)]/80 hover:bg-[var(--color-sand)]"
            }`}
          >
            {labels[cat.id] ?? cat.id}
          </button>
        )
      })}
    </div>
  )
}
