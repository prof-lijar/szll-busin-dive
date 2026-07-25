import { useDashboard } from "../state/DashboardContext"

const VIEWS = [
  { id: "map", icon: "🗺️", label: ["사각지대", "지도"] },
  { id: "latent", icon: "👥", label: ["숨은", "수요"] },
  { id: "building", icon: "🏢", label: ["건물", "접근성"] },
]

/** Left navigation rail — switches top-level views */
export default function SideNav() {
  const { view, setView } = useDashboard()

  return (
    <nav className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 border-r border-[var(--ab-hairline-soft)] bg-white py-3">
      {VIEWS.map((v) => {
        const active = view === v.id
        return (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={`flex w-[64px] flex-col items-center gap-0.5 rounded-[var(--ab-r-md)] px-1 py-2.5 transition-colors ${
              active
                ? "bg-[var(--ab-ink)] text-white"
                : "text-[var(--ab-muted)] hover:bg-[var(--ab-soft)] hover:text-[var(--ab-ink)]"
            }`}
          >
            <span className="text-[18px] leading-none">{v.icon}</span>
            <span className="text-[10px] font-semibold leading-tight text-center">
              {v.label[0]}
              <br />
              {v.label[1]}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
