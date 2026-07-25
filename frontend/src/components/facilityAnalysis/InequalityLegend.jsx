import { useLocale } from "../../i18n/LocaleContext"

export default function InequalityLegend() {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage

  return (
    <div className="rounded-lg bg-white/95 px-3 py-2 text-[11px] shadow-sm">
      <p className="mb-1.5 font-semibold text-[var(--color-ink-soft)]">
        {p?.legendTitle ?? "Build priority"}
      </p>
      <div
        className="h-2.5 w-36 rounded-full"
        style={{
          background:
            "linear-gradient(90deg, rgb(26,127,75), rgb(154,107,18), rgb(196,92,26), rgb(180,35,24))",
        }}
      />
      <div className="mt-1 flex justify-between text-[10px] font-medium text-[var(--color-ink-soft)]">
        <span>{p?.legendLow ?? "Low"}</span>
        <span>{p?.legendHigh ?? "High"}</span>
      </div>
    </div>
  )
}
