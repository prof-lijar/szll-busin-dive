import { GAP_LEVELS, getGapMeta } from "../../../data/mapGridMock"
import {
  enumLabel,
  formatCellDisplayName,
  formatCellShortName,
  formatMessage,
  useLocale,
} from "../../../i18n/LocaleContext"

export default function GridMap({
  cells,
  cols,
  rows,
  selectedId,
  onSelect,
  activeFacilityTypes,
  pageState,
}) {
  const { t } = useLocale()
  const m = t.mapPage

  if (pageState === "loading") {
    return (
      <div className="flex h-[min(58vh,560px)] items-center justify-center rounded-2xl border border-[var(--color-line)] bg-white">
        <p className="text-sm text-[var(--color-ink-soft)]">{m.loading}</p>
      </div>
    )
  }

  if (pageState === "error") {
    return (
      <div className="flex h-[min(58vh,560px)] flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--color-fail)]/30 bg-[var(--color-fail-bg)]">
        <p className="font-semibold text-[var(--color-fail)]">{m.errorTitle}</p>
        <p className="text-xs text-[var(--color-ink-soft)]">{m.errorHint}</p>
      </div>
    )
  }

  if (pageState === "empty" || cells.length === 0) {
    return (
      <div className="flex h-[min(58vh,560px)] items-center justify-center rounded-2xl border border-dashed border-[var(--color-line)] bg-white">
        <p className="text-sm text-[var(--color-ink-soft)]">{m.empty}</p>
      </div>
    )
  }

  const byKey = new Map(cells.map((c) => [`${c.row}-${c.col}`, c]))

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[#d7e4e2] shadow-sm">
      <div className="border-b border-[var(--color-line)] bg-white/90 px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">{m.introTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]">
              {m.introBodyBefore}
              <strong className="font-semibold text-[var(--color-ink)]">{m.introBodyStrong}</strong>
              {m.introBodyAfter}
            </p>
          </div>
          <p className="text-[11px] text-[var(--color-ink-soft)]">
            {formatMessage(m.gridMeta, { rows, cols })}
          </p>
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="mx-auto grid w-full max-w-4xl grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
          <div aria-hidden />
          <p className="text-center text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {m.north}
          </p>
          <div aria-hidden />

          <p className="pr-1 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {m.west}
          </p>

          <div
            className="grid w-full gap-1.5"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            role="grid"
            aria-label={m.gridAria}
          >
            {Array.from({ length: rows * cols }, (_, index) => {
              const row = Math.floor(index / cols)
              const col = index % cols
              const cell = byKey.get(`${row}-${col}`)
              if (!cell) {
                return <div key={`empty-${index}`} className="aspect-square rounded-md bg-white/30" />
              }

              const gap = getGapMeta(cell.gapLevel)
              const gapLabel = enumLabel(t, "gap", cell.gapLevel, gap.label)
              const selected = cell.id === selectedId
              const hasLayer =
                !activeFacilityTypes.length ||
                activeFacilityTypes.some(
                  (typeId) => cell.facilities?.[typeId] != null && cell.facilities[typeId] > 0,
                )

              return (
                <button
                  key={cell.id}
                  type="button"
                  role="gridcell"
                  aria-selected={selected}
                  onClick={() => onSelect(cell.id)}
                  title={`${formatCellDisplayName(t, cell)}\n${formatMessage(m.gapTooltip, { gap: gapLabel })}\nID: ${cell.id}`}
                  className={`relative aspect-square rounded-md border text-left transition ${
                    selected
                      ? "z-10 scale-[1.04] border-[var(--color-sea-deep)] ring-2 ring-[var(--color-sea)] ring-offset-1"
                      : "border-black/10 hover:brightness-95"
                  } ${hasLayer ? "" : "opacity-40"}`}
                  style={{ backgroundColor: gap.bg }}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-1.5 rounded-t-md"
                    style={{ backgroundColor: gap.color }}
                  />
                  <span
                    className="absolute inset-x-0 top-2 px-0.5 text-center text-[9px] font-bold leading-tight sm:text-[10px]"
                    style={{ color: gap.color }}
                  >
                    {enumLabel(t, "gapShort", cell.gapLevel, "—")}
                  </span>
                  <span className="absolute bottom-1 left-0 right-0 text-center font-num text-[9px] font-semibold text-[var(--color-ink)]/65 sm:text-[10px]">
                    {formatCellShortName(t, cell)}
                  </span>
                  {cell.dataQuality === "missing" || cell.dataQuality === "stale" ? (
                    <span className="absolute top-2 right-1 size-1.5 rounded-full bg-[#5b6b75]" />
                  ) : null}
                </button>
              )
            })}
          </div>

          <p className="pl-1 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {m.east}
          </p>

          <div aria-hidden />
          <p className="text-center text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            {m.south}
          </p>
          <div aria-hidden />
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--color-line)] bg-white/90 px-4 py-3">
        <div className="flex flex-wrap gap-3">
          {Object.values(GAP_LEVELS).map((g) => (
            <span
              key={g.id}
              className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-ink-soft)]"
            >
              <span className="size-3 rounded-sm" style={{ backgroundColor: g.color }} />
              {enumLabel(t, "gap", g.id, g.label)}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-[var(--color-ink-soft)]">{m.footerNote}</p>
      </div>
    </div>
  )
}
