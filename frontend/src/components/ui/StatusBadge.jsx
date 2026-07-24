import { enumLabel, useLocale } from "../../i18n/LocaleContext"

const STYLES = {
  PASS: {
    box: "bg-[var(--color-pass-bg)] text-[var(--color-pass)] ring-[var(--color-pass)]/20",
    dot: "bg-[var(--color-pass)]",
    label: "PASS",
  },
  UNKNOWN: {
    box: "bg-[var(--color-unknown-bg)] text-[var(--color-unknown)] ring-[var(--color-unknown)]/20",
    dot: "bg-[var(--color-unknown)]",
    label: "UNKNOWN",
  },
  FAIL: {
    box: "bg-[var(--color-fail-bg)] text-[var(--color-fail)] ring-[var(--color-fail)]/20",
    dot: "bg-[var(--color-fail)]",
    label: "FAIL",
  },
  loading: {
    box: "bg-slate-100 text-slate-600 ring-slate-300/50",
    dot: "bg-slate-400 animate-pulse",
    label: "loading",
  },
  success: {
    box: "bg-[var(--color-pass-bg)] text-[var(--color-pass)] ring-[var(--color-pass)]/20",
    dot: "bg-[var(--color-pass)]",
    label: "success",
  },
  empty: {
    box: "bg-slate-100 text-slate-500 ring-slate-300/40",
    dot: "bg-slate-400",
    label: "empty",
  },
  error: {
    box: "bg-[var(--color-fail-bg)] text-[var(--color-fail)] ring-[var(--color-fail)]/20",
    dot: "bg-[var(--color-fail)]",
    label: "error",
  },
  missing: {
    box: "bg-[#eef1f4] text-[#5b6b75] ring-slate-300/50",
    dot: "bg-[#5b6b75]",
    label: "missing",
  },
  stale: {
    box: "bg-[var(--color-unknown-bg)] text-[var(--color-unknown)] ring-[var(--color-unknown)]/20",
    dot: "bg-[var(--color-unknown)]",
    label: "stale",
  },
  conflicting: {
    box: "bg-[#f3e8ff] text-[#6b3fa0] ring-[#6b3fa0]/20",
    dot: "bg-[#6b3fa0]",
    label: "conflicting",
  },
  low: {
    box: "bg-[#e4f6ec] text-[#1a7f4b] ring-[#1a7f4b]/20",
    dot: "bg-[#1a7f4b]",
  },
  medium: {
    box: "bg-[#fff3d6] text-[#9a6b12] ring-[#9a6b12]/20",
    dot: "bg-[#9a6b12]",
  },
  high: {
    box: "bg-[#ffe8d6] text-[#c45c1a] ring-[#c45c1a]/20",
    dot: "bg-[#c45c1a]",
  },
  critical: {
    box: "bg-[#fdecea] text-[#b42318] ring-[#b42318]/20",
    dot: "bg-[#b42318]",
  },
  check: {
    box: "bg-[#e8eef1] text-[#5b6b75] ring-slate-300/50",
    dot: "bg-[#5b6b75]",
  },
}

const GAP_STATUSES = new Set(["low", "medium", "high", "critical", "check"])

export default function StatusBadge({ status, label, size = "md" }) {
  const { t } = useLocale()
  const meta = STYLES[status] ?? STYLES.UNKNOWN
  const padding = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
  const resolvedLabel =
    label ??
    (GAP_STATUSES.has(status) ? enumLabel(t, "gap", status, status) : (meta.label ?? status))

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-semibold tracking-wide ring-1 ring-inset ${padding} ${meta.box}`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${meta.dot}`} />
      {resolvedLabel}
    </span>
  )
}
