import { useDashboard } from "../state/DashboardContext"
import DongDetailPanel from "./DongDetailPanel"
import RankingTable from "./RankingTable"
import SurveyPriorityList from "./SurveyPriorityList"
import MatrixView from "./MatrixView"
import AgentPanel from "./AgentPanel"

const TABS = [
  { id: "detail", label: "상세" },
  { id: "ranking", label: "랭킹" },
  { id: "survey", label: "조사 우선순위" },
  { id: "matrix", label: "매트릭스" },
  { id: "ai", label: "AI" },
]

export default function RightRail() {
  const { tab, setTab } = useDashboard()

  return (
    <aside className="flex h-full w-[400px] shrink-0 flex-col border-l border-[var(--ab-hairline-soft)] bg-white">
      <nav className="flex gap-1 px-3 pt-3 pb-2 border-b border-[var(--ab-hairline-soft)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`dbv2-pill px-3 py-1.5 text-[12px] font-medium ${
              t.id === "ai" && tab !== "ai"
                ? "border border-[var(--color-sea)] text-[var(--color-sea)] hover:bg-[var(--color-sea)] hover:text-white"
                : tab === t.id
                  ? t.id === "ai"
                    ? "bg-[var(--color-sea)] text-white"
                    : "bg-[var(--ab-ink)] text-white"
                  : "text-[var(--ab-muted)] hover:bg-[var(--ab-soft)] hover:text-[var(--ab-ink)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {tab === "detail" && <DongDetailPanel />}
        {tab === "ranking" && <RankingTable />}
        {tab === "survey" && <SurveyPriorityList />}
        {tab === "matrix" && <MatrixView />}
        {tab === "ai" && <AgentPanel />}
      </div>
    </aside>
  )
}
