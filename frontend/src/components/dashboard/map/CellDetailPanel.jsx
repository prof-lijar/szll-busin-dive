import StatusBadge from "../../ui/StatusBadge"
import { FACILITY_TYPES, getGapMeta } from "../../../data/mapGridMock"
import { LinkButton } from "../../router/nav"

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--color-line)] py-2.5 text-sm last:border-0">
      <span className="shrink-0 text-[var(--color-ink-soft)]">{label}</span>
      <span className="text-right font-medium text-[var(--color-ink)]">{children}</span>
    </div>
  )
}

function formatCount(value, missingLabel) {
  if (value == null) return missingLabel
  return <span className="font-num">{value}개</span>
}

export default function CellDetailPanel({ cell, onRequestVerify }) {
  if (!cell) {
    return (
      <aside className="panel flex h-full min-h-72 flex-col items-center justify-center rounded-2xl p-6 text-center shadow-sm">
        <p className="font-display text-lg font-bold">선택된 셀 없음</p>
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
          지도 격자 또는 목록에서 셀을 선택하세요.
        </p>
      </aside>
    )
  }

  const gap = getGapMeta(cell.gapLevel)

  return (
    <aside className="panel flex h-full flex-col rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
            셀 상세 · {cell.regionLabel}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">
            {cell.displayName ?? cell.id}
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
            {cell.gridSizeM}m × {cell.gridSizeM}m 구역 · ID {cell.id}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={cell.gapLevel} />
          <StatusBadge status={cell.dataQuality} />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
        <Row label="셀 ID">
          <span className="font-num">{cell.id}</span>
        </Row>
        <Row label="완료 이동 건수">
          {cell.completedTrips == null ? (
            <span className="text-[var(--color-ink-soft)]">확인 필요</span>
          ) : (
            <span className="font-num">{cell.completedTrips}</span>
          )}
        </Row>
        <Row label="취소 이동 건수">
          {cell.canceledTrips == null ? (
            <span className="text-[var(--color-ink-soft)]">확인 필요</span>
          ) : (
            <span className="font-num">{cell.canceledTrips}</span>
          )}
        </Row>
        <Row label="수요 정규화 값">
          {cell.demandNormalized == null ? (
            <span className="text-[var(--color-ink-soft)]">—</span>
          ) : (
            <span className="font-num">{cell.demandNormalized.toFixed(2)}</span>
          )}
        </Row>
        <Row label="수요 등급">{cell.demandGrade}</Row>
        <Row label="시설 공급 범위">
          {cell.facilitySupplyRange == null ? (
            <span className="text-[var(--color-ink-soft)]">—</span>
          ) : (
            <span className="font-num">{(cell.facilitySupplyRange * 100).toFixed(0)}%</span>
          )}
        </Row>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
          시설 유형별 개수
        </p>
        <ul className="space-y-2 rounded-xl bg-[var(--color-sand)] p-3">
          {FACILITY_TYPES.map((f) => {
            const count = cell.facilities?.[f.id]
            const isCharging = f.id === "charging"
            return (
              <li key={f.id} className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-ink-soft)]">{f.label}</span>
                <span className="font-medium">
                  {isCharging && count == null
                    ? "충전 시설 정보 확인 필요"
                    : formatCount(count, "정보 확인 필요")}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--color-line)] bg-white/80 px-3">
        <Row label="가장 가까운 시설 거리">
          <span className="text-xs leading-relaxed">
            {FACILITY_TYPES.map((f) => {
              const d = cell.nearestFacilityM?.[f.id]
              if (f.id === "charging" && cell.facilities?.charging == null) {
                return (
                  <span key={f.id} className="mb-1 block">
                    충전: 정보 확인 필요
                  </span>
                )
              }
              return (
                <span key={f.id} className="mb-1 block">
                  {f.label.replace("장애인 ", "").replace("휠체어 ", "")}:{" "}
                  {d == null ? "—" : <span className="font-num">{d}m</span>}
                </span>
              )
            })}
          </span>
        </Row>
        <Row label="접근성 격차 지수">
          {cell.accessibilityGapIndex == null ? (
            "—"
          ) : (
            <span className="font-num" style={{ color: gap.color }}>
              {cell.accessibilityGapIndex.toFixed(2)}
            </span>
          )}
        </Row>
        <Row label="신뢰도 점수">
          {cell.confidenceScore == null ? (
            "—"
          ) : (
            <span className="font-num">{(cell.confidenceScore * 100).toFixed(0)}%</span>
          )}
        </Row>
        <Row label="데이터 품질 상태">
          <StatusBadge status={cell.dataQuality} size="sm" />
        </Row>
        <Row label="누락된 근거">
          {cell.missingEvidence?.length ? (
            <span className="text-xs text-[var(--color-ink-soft)]">
              {cell.missingEvidence.join(", ")}
            </span>
          ) : (
            "없음"
          )}
        </Row>
        <Row label="데이터 버전">
          <span className="font-num text-xs">{cell.dataVersion}</span>
        </Row>
        <Row label="모델 버전">
          <span className="font-num text-xs">{cell.modelVersion}</span>
        </Row>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <LinkButton
          to="/dashboard/priorities"
          className="rounded-xl bg-[var(--color-sea)] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-sea-deep)]"
        >
          우선순위 보기
        </LinkButton>
        <button
          type="button"
          className="rounded-xl bg-white px-3 py-2.5 text-sm font-semibold ring-1 ring-[var(--color-line)]"
          onClick={() => alert("개선 시뮬레이션은 다음 단계에서 연결됩니다. (mock)")}
        >
          개선 시뮬레이션
        </button>
        <button
          type="button"
          className="rounded-xl bg-[var(--color-unknown-bg)] px-3 py-2.5 text-sm font-semibold text-[var(--color-unknown)]"
          onClick={() => onRequestVerify?.(cell)}
        >
          현장 검증 요청
        </button>
      </div>
    </aside>
  )
}
