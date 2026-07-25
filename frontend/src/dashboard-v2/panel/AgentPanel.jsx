import { useMemo } from "react"
import { useDashboard } from "../state/DashboardContext"
import GovernorChat from "../../components/facilityAnalysis/GovernorChat"
import { buildAnalysisContext } from "../lib/agentContext"

export default function AgentPanel() {
  const { data, dongByName, selectedDong } = useDashboard()
  const dong = selectedDong ? dongByName[selectedDong] : null

  const analysisContext = useMemo(
    () => buildAnalysisContext(data, dong, selectedDong),
    [data, dong, selectedDong]
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {!selectedDong && (
        <p className="shrink-0 px-4 pt-3 pb-2 text-[11px] text-[var(--ab-muted)]">
          동을 선택하면 해당 지역 데이터로 질문할 수 있습니다. 지금은 전체 해운대구 데이터로 답합니다.
        </p>
      )}
      {selectedDong && (
        <p className="shrink-0 px-4 pt-3 pb-1 text-[11px] font-medium text-[var(--ab-muted)]">
          <span className="text-[var(--ab-ink)]">{selectedDong}</span> 기준으로 답합니다
        </p>
      )}
      <GovernorChat
        analysisContext={analysisContext}
        variant="panel"
        open
      />
    </div>
  )
}
