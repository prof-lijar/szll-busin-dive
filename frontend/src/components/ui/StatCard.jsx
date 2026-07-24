export default function StatCard({ label, value, hint, tone = "default" }) {
  const tones = {
    default: "text-[var(--color-ink)]",
    sea: "text-[var(--color-sea)]",
    pass: "text-[var(--color-pass)]",
    unknown: "text-[var(--color-unknown)]",
    fail: "text-[var(--color-fail)]",
    accent: "text-[var(--color-accent)]",
  }

  return (
    <article className="panel rounded-2xl p-4 shadow-sm">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
        {label}
      </p>
      <p className={`mt-2 font-num text-3xl font-extrabold leading-none tracking-tight ${tones[tone]}`}>
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-[var(--color-ink-soft)]">{hint}</p> : null}
    </article>
  )
}
