import { Map, Users, Building2 } from "lucide-react"
import { useDashboard } from "../state/DashboardContext"

const VIEWS = [
  { id: "map", Icon: Map, label: ["사각지대", "지도"] },
  { id: "latent", Icon: Users, label: ["숨은", "수요"] },
  { id: "building", Icon: Building2, label: ["건물", "접근성"] },
]

/**
 * Left navigation rail — DESIGN-airbnb product-tab pattern adapted vertical:
 * transparent items, ink-vs-muted text, Rausch underline rule on the active
 * tab, icon-button-circle (surface-strong) glyph containers, soft hover fill.
 */
export default function SideNav() {
  const { view, setView } = useDashboard()

  return (
    <nav className="flex w-[88px] shrink-0 flex-col items-center gap-1 border-r border-[var(--ab-hairline-soft)] bg-[var(--ab-canvas)] py-4">
      {VIEWS.map(({ id, Icon, label }) => {
        const active = view === id
        return (
          <button
            key={id}
            onClick={() => setView(id)}
            aria-current={active ? "page" : undefined}
            className="group flex w-[76px] flex-col items-center gap-1.5 rounded-[var(--ab-r-md)] px-1 pt-2.5 pb-2 transition-colors hover:bg-[var(--ab-soft)]"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                active
                  ? "bg-[var(--ab-ink)] text-white"
                  : "bg-[var(--ab-strong)] text-[var(--ab-muted)] group-hover:text-[var(--ab-ink)]"
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
            </span>
            <span
              className={`text-center text-[11px] font-semibold leading-[1.25] tracking-[-0.1px] transition-colors ${
                active ? "text-[var(--ab-ink)]" : "text-[var(--ab-muted)] group-hover:text-[var(--ab-ink)]"
              }`}
            >
              {label[0]}
              <br />
              {label[1]}
            </span>
            {/* product-tab-active underline rule, in brand voltage */}
            <span
              className={`h-[2.5px] w-5 rounded-full transition-all ${
                active ? "bg-[var(--ab-primary)] opacity-100" : "opacity-0"
              }`}
            />
          </button>
        )
      })}
    </nav>
  )
}
