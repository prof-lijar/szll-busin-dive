import { useState } from "react"
import { useDashboard } from "../state/DashboardContext"
import { num, pct } from "../lib/format"

/**
 * F8 — WillChair survey priority: which unsurveyed restaurants to visit first,
 * ranked by wheelchair demand × information vacuum.
 */
export default function SurveyPriorityList() {
  const { data, selectDong } = useDashboard()
  const [open, setOpen] = useState(data.survey.dongs[0]?.dong ?? null)
  const rows = [...data.survey.dongs].sort((a, b) => b.priority_score - a.priority_score)

  return (
    <div className="overflow-y-auto px-4 py-3 space-y-2">
      <p className="text-[11px] leading-relaxed text-[var(--ab-muted)] px-1">
        수요는 높은데 접근성 정보가 없는 동네부터 조사합니다. 점수 = 휠체어 수요 × 정보 공백.
      </p>
      {rows.map((s) => {
        const isOpen = open === s.dong
        return (
          <div key={s.dong} className="dbv2-card overflow-hidden">
            <button
              onClick={() => {
                setOpen(isOpen ? null : s.dong)
                selectDong(s.dong)
              }}
              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left hover:bg-[var(--ab-soft)]"
            >
              <span className="text-[13px] font-semibold text-[var(--ab-ink)]">{s.dong}</span>
              <span className="text-[11px] text-[var(--ab-muted)]">
                미조사 {num(s.unsurveyed)}곳 · 커버리지 {pct(s.bf_coverage, 1)}
              </span>
              <span className="ml-auto flex items-center gap-1.5">
                <span className="h-1.5 w-16 rounded-full bg-[var(--ab-strong)] overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-[var(--ab-primary)]"
                    style={{ width: `${s.priority_score * 100}%` }}
                  />
                </span>
                <span className="text-[11px] font-bold text-[var(--ab-primary-active)] w-8 text-right">
                  {(s.priority_score * 100).toFixed(0)}
                </span>
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-[var(--ab-hairline-soft)] max-h-56 overflow-y-auto">
                {s.top_unsurveyed.map((r, i) => (
                  <div
                    key={`${r.name}-${i}`}
                    className="flex items-center gap-2 px-3.5 py-1.5 text-[12px] border-b border-[var(--ab-hairline-soft)] last:border-0"
                  >
                    <span className="w-4 text-[10px] text-[var(--ab-muted-soft)]">{i + 1}</span>
                    <span className="font-medium text-[var(--ab-body)] truncate">{r.name}</span>
                    <span className="text-[10px] text-[var(--ab-muted-soft)] truncate">{r.category}</span>
                    <span className="ml-auto shrink-0 text-[10px] text-[var(--ab-muted)]">
                      주변수요 {num(r.grid_trips)}건
                    </span>
                  </div>
                ))}
                {s.top_unsurveyed.length === 0 && (
                  <div className="px-3.5 py-3 text-[11px] text-[var(--ab-muted)]">미조사 대상 없음</div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
