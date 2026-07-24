import StatusBadge from "../../ui/StatusBadge"
import { FACILITY_TYPES, getGapMeta } from "../../../data/mapGridMock"
import { LinkButton } from "../../router/nav"
import {
  enumLabel,
  formatCellDisplayName,
  formatMessage,
  localizeEvidenceList,
  useLocale,
} from "../../../i18n/LocaleContext"

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--color-line)] py-2.5 text-sm last:border-0">
      <span className="shrink-0 text-[var(--color-ink-soft)]">{label}</span>
      <span className="text-right font-medium text-[var(--color-ink)]">{children}</span>
    </div>
  )
}

export default function CellDetailPanel({ cell, onRequestVerify }) {
  const { t } = useLocale()
  const m = t.mapPage

  function formatCount(value) {
    if (value == null) return m.infoMissing
    return <span className="font-num">{formatMessage(t.common.countUnit, { n: value })}</span>
  }

  if (!cell) {
    return (
      <aside className="panel flex h-full min-h-72 flex-col items-center justify-center rounded-2xl p-6 text-center shadow-sm">
        <p className="font-display text-lg font-bold text-[var(--color-ink)]">{m.noCell}</p>
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{m.noCellHint}</p>
      </aside>
    )
  }

  const gap = getGapMeta(cell.gapLevel)
  const regionLabel = enumLabel(t, "region", cell.regionId)

  return (
    <aside className="panel flex h-full flex-col rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
            {formatMessage(m.cellDetail, { region: regionLabel })}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--color-ink)]">
            {formatCellDisplayName(t, cell)}
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
            {formatMessage(m.cellSize, { size: cell.gridSizeM, id: cell.id })}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={cell.gapLevel} />
          <StatusBadge status={cell.dataQuality} />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
        <Row label={m.rowId}>
          <span className="font-num">{cell.id}</span>
        </Row>
        <Row label={m.rowCompleted}>
          {cell.completedTrips == null ? (
            <span className="text-[var(--color-ink-soft)]">{t.common.checkNeeded}</span>
          ) : (
            <span className="font-num">{cell.completedTrips}</span>
          )}
        </Row>
        <Row label={m.rowCanceled}>
          {cell.canceledTrips == null ? (
            <span className="text-[var(--color-ink-soft)]">{t.common.checkNeeded}</span>
          ) : (
            <span className="font-num">{cell.canceledTrips}</span>
          )}
        </Row>
        <Row label={m.rowDemandNorm}>
          {cell.demandNormalized == null ? (
            <span className="text-[var(--color-ink-soft)]">—</span>
          ) : (
            <span className="font-num">{cell.demandNormalized.toFixed(2)}</span>
          )}
        </Row>
        <Row label={m.rowDemandGrade}>
          {enumLabel(t, "demandGrade", cell.demandGrade, cell.demandGrade)}
        </Row>
        <Row label={m.rowSupply}>
          {cell.facilitySupplyRange == null ? (
            <span className="text-[var(--color-ink-soft)]">—</span>
          ) : (
            <span className="font-num">{(cell.facilitySupplyRange * 100).toFixed(0)}%</span>
          )}
        </Row>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          {m.facilityCounts}
        </p>
        <ul className="space-y-2 rounded-xl bg-[var(--color-sand)] p-3">
          {FACILITY_TYPES.map((f) => {
            const count = cell.facilities?.[f.id]
            const isCharging = f.id === "charging"
            return (
              <li key={f.id} className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-ink-soft)]">
                  {enumLabel(t, "facilityMap", f.id, f.label)}
                </span>
                <span className="font-medium">
                  {isCharging && count == null ? m.chargingMissing : formatCount(count)}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
        <Row label={m.nearest}>
          <span className="text-xs leading-relaxed">
            {FACILITY_TYPES.map((f) => {
              const d = cell.nearestFacilityM?.[f.id]
              if (f.id === "charging" && cell.facilities?.charging == null) {
                return (
                  <span key={f.id} className="mb-1 block">
                    {m.chargingShortMissing}
                  </span>
                )
              }
              return (
                <span key={f.id} className="mb-1 block">
                  {enumLabel(t, "facilityShort", f.id, f.label)}:{" "}
                  {d == null ? "—" : <span className="font-num">{d}m</span>}
                </span>
              )
            })}
          </span>
        </Row>
        <Row label={m.gapIndex}>
          {cell.accessibilityGapIndex == null ? (
            "—"
          ) : (
            <span className="font-num" style={{ color: gap.color }}>
              {cell.accessibilityGapIndex.toFixed(2)}
            </span>
          )}
        </Row>
        <Row label={m.confidence}>
          {cell.confidenceScore == null ? (
            "—"
          ) : (
            <span className="font-num">{(cell.confidenceScore * 100).toFixed(0)}%</span>
          )}
        </Row>
        <Row label={m.dataQuality}>
          <StatusBadge status={cell.dataQuality} size="sm" />
        </Row>
        <Row label={m.missingEvidence}>
          {cell.missingEvidence?.length ? (
            <span className="text-xs text-[var(--color-ink-soft)]">
              {localizeEvidenceList(t, cell.missingEvidence).join(", ")}
            </span>
          ) : (
            t.common.none
          )}
        </Row>
        <Row label={m.dataVersion}>
          <span className="font-num text-xs">{cell.dataVersion}</span>
        </Row>
        <Row label={m.modelVersion}>
          <span className="font-num text-xs">{cell.modelVersion}</span>
        </Row>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <LinkButton
          to="/dashboard/priorities"
          className="rounded-xl bg-[var(--color-sea)] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-sea-deep)]"
        >
          {m.viewPriorities}
        </LinkButton>
        <button
          type="button"
          className="rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-[var(--color-ink)] ring-1 ring-[var(--color-line)]"
          onClick={() => alert(m.simAlert)}
        >
          {m.simCta}
        </button>
        <button
          type="button"
          className="rounded-xl bg-[var(--color-unknown-bg)] px-3 py-2.5 text-sm font-semibold text-[var(--color-unknown)]"
          onClick={() => onRequestVerify?.(cell)}
        >
          {m.verifyCta}
        </button>
      </div>
    </aside>
  )
}
