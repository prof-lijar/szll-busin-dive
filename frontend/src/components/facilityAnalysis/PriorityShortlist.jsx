import { formatMessage, useLocale } from "../../i18n/LocaleContext"
import { WALK_GAP_M } from "../../lib/inequalityScore"

function PlaceRow({ item, index, selectedId, onSelect, facilityType, p, typeLabel }) {
  const active = item.id === selectedId
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className={`w-full rounded-xl border px-3 py-3 text-left transition ${
          active
            ? "border-[var(--color-sea)] bg-[var(--color-sea-mist)]"
            : "border-[var(--color-line)] bg-white/80 hover:border-[var(--color-sea)]/40"
        }`}
      >
        <div className="flex items-start gap-2">
          <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--color-sand)] text-[11px] font-bold tabular-nums text-[var(--color-ink)]">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--color-ink)]">{item.placeName}</p>
            {item.isGap ? (
              <p className="mt-0.5 text-xs font-semibold text-[var(--color-sea-deep)]">
                {formatMessage(p?.addFacility ?? "Add: {type}", { type: typeLabel })}
              </p>
            ) : (
              <p className="mt-0.5 text-xs font-semibold text-[var(--color-pass)]">
                {p?.coveredBadge ?? "Facility nearby"}
              </p>
            )}
            <p className="mt-1 text-[11px] text-[var(--color-ink-soft)]">
              {formatMessage(p?.whyEvidence ?? "{n} trips · nearest {type}: {name} ({m} m)", {
                n: item.demandCount,
                type: typeLabel,
                name: item.nearestName || (p?.unknownFacility ?? "—"),
                m: Math.round(item.nearestM),
              })}
            </p>
          </div>
        </div>
      </button>
    </li>
  )
}

export default function PriorityShortlist({
  gaps,
  covered,
  selectedId,
  onSelect,
  facilityType,
  walkGapM = WALK_GAP_M,
  compactHeader = false,
}) {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage
  const typeLabel = p?.facilityTypes?.[facilityType] ?? facilityType

  return (
    <div className={compactHeader ? "flex flex-col" : "flex h-full min-h-0 flex-col"}>
      {!compactHeader ? (
        <div className="mb-2 shrink-0 px-1">
          <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
            {p?.listTitle ?? "Build here first"}
          </h3>
          <p className="mt-0.5 text-[11px] text-[var(--color-ink-soft)]">
            {formatMessage(
              p?.listLeadGap ?? "Destinations with nearest {type} farther than {m} m",
              { type: typeLabel, m: walkGapM },
            )}
          </p>
        </div>
      ) : (
        <p className="mb-2 shrink-0 px-1 text-[11px] text-[var(--color-ink-soft)]">
          {formatMessage(
            p?.listLeadGap ?? "Destinations with nearest {type} farther than {m} m",
            { type: typeLabel, m: walkGapM },
          )}
        </p>
      )}

      <div
        className={
          compactHeader
            ? "space-y-4 pr-1"
            : "min-h-0 flex-1 space-y-4 overflow-y-auto pr-1"
        }
      >
        <section>
          <h4 className="mb-1.5 px-1 text-[10px] font-semibold tracking-[0.12em] text-[var(--color-ink-soft)] uppercase">
            {p?.gapSection ?? "Facility gap"}
          </h4>
          {gaps.length === 0 ? (
            <p className="px-1 text-sm text-[var(--color-ink-soft)]">
              {p?.listEmpty ?? "No gap destinations for this filter"}
            </p>
          ) : (
            <ul className="space-y-2">
              {gaps.map((item, index) => (
                <PlaceRow
                  key={item.id}
                  item={item}
                  index={index}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  facilityType={facilityType}
                  p={p}
                  typeLabel={typeLabel}
                />
              ))}
            </ul>
          )}
        </section>

        <section>
          <h4 className="mb-1.5 px-1 text-[10px] font-semibold tracking-[0.12em] text-[var(--color-ink-soft)] uppercase">
            {p?.coveredSection ?? "High demand · already near a facility"}
          </h4>
          {covered.length === 0 ? (
            <p className="px-1 text-xs text-[var(--color-ink-soft)]">{p?.coveredEmpty ?? "None"}</p>
          ) : (
            <ul className="space-y-2">
              {covered.map((item, index) => (
                <PlaceRow
                  key={item.id}
                  item={item}
                  index={index}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  facilityType={facilityType}
                  p={p}
                  typeLabel={typeLabel}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
