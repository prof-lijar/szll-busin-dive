import { GAP_LEVELS, getGapMeta } from "../../../data/mapGridMock"

const GAP_SHORT = {
  low: "낮음",
  medium: "보통",
  high: "높음",
  critical: "매우",
  check: "확인",
}

export default function GridMap({
  cells,
  cols,
  rows,
  selectedId,
  onSelect,
  activeFacilityTypes,
  pageState,
}) {
  if (pageState === "loading") {
    return (
      <div className="flex h-[min(58vh,560px)] items-center justify-center rounded-2xl border border-[var(--color-line)] bg-white">
        <p className="text-sm text-[var(--color-ink-soft)]">격자 데이터를 불러오는 중…</p>
      </div>
    )
  }

  if (pageState === "error") {
    return (
      <div className="flex h-[min(58vh,560px)] flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--color-fail)]/30 bg-[var(--color-fail-bg)]">
        <p className="font-semibold text-[var(--color-fail)]">지도 데이터를 불러오지 못했습니다</p>
        <p className="text-xs text-[var(--color-ink-soft)]">mock error 상태</p>
      </div>
    )
  }

  if (pageState === "empty" || cells.length === 0) {
    return (
      <div className="flex h-[min(58vh,560px)] items-center justify-center rounded-2xl border border-dashed border-[var(--color-line)] bg-white">
        <p className="text-sm text-[var(--color-ink-soft)]">조건에 해당하는 셀이 없습니다</p>
      </div>
    )
  }

  const byKey = new Map(cells.map((c) => [`${c.row}-${c.col}`, c]))

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[#d7e4e2] shadow-sm">
      <div className="border-b border-[var(--color-line)] bg-white/90 px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              송정동을 250m × 250m 칸으로 나눈 지도
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]">
              네모 하나 = 실제 땅 한 구역. 색 ={" "}
              <strong className="font-semibold text-[var(--color-ink)]">접근성 격차</strong>
              (두리발 수요는 있는데 화장실·주차·경사로 같은 시설이 부족한 정도).
              빨간 칸일수록 “여기가 사각지대”에 가깝습니다.
            </p>
          </div>
          <p className="text-[11px] text-[var(--color-ink-soft)]">
            {rows}행 × {cols}열 · 위쪽이 북쪽
          </p>
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="mx-auto grid w-full max-w-4xl grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
          <div aria-hidden />
          <p className="text-center text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            북
          </p>
          <div aria-hidden />

          <p className="pr-1 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            서
          </p>

          <div
            className="grid w-full gap-1.5"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            role="grid"
            aria-label="접근성 사각지대 250m 격자"
          >
            {Array.from({ length: rows * cols }, (_, index) => {
              const row = Math.floor(index / cols)
              const col = index % cols
              const cell = byKey.get(`${row}-${col}`)
              if (!cell) {
                return <div key={`empty-${index}`} className="aspect-square rounded-md bg-white/30" />
              }

              const gap = getGapMeta(cell.gapLevel)
              const selected = cell.id === selectedId
              const hasLayer =
                !activeFacilityTypes.length ||
                activeFacilityTypes.some(
                  (t) => cell.facilities?.[t] != null && cell.facilities[t] > 0,
                )

              return (
                <button
                  key={cell.id}
                  type="button"
                  role="gridcell"
                  aria-selected={selected}
                  onClick={() => onSelect(cell.id)}
                  title={`${cell.displayName}\n격차: ${gap.label}\nID: ${cell.id}`}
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
                    {GAP_SHORT[cell.gapLevel] ?? "—"}
                  </span>
                  <span className="absolute bottom-1 left-0 right-0 text-center font-num text-[9px] font-semibold text-[var(--color-ink)]/65 sm:text-[10px]">
                    {cell.shortName}
                  </span>
                  {cell.dataQuality === "missing" || cell.dataQuality === "stale" ? (
                    <span className="absolute top-2 right-1 size-1.5 rounded-full bg-[#5b6b75]" />
                  ) : null}
                </button>
              )
            })}
          </div>

          <p className="pl-1 text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            동
          </p>

          <div aria-hidden />
          <p className="text-center text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
            남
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
              {g.label}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-[var(--color-ink-soft)]">
          칸 안 숫자(예: 13번)는 구역 번호입니다. 예전 <code className="rounded bg-[var(--color-sand)] px-1">R1C4</code> 는
          행·열 좌표용 ID라서 상세 패널에만 남겨 둡니다.
        </p>
      </div>
    </div>
  )
}
