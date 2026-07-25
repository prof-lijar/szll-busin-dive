import { NavLink } from "../router/nav"
import { useLocale } from "../../i18n/LocaleContext"
import { SIDEBAR_ICONS, SidebarIcon } from "./sidebarIcons"

export default function Sidebar({
  mobileOpen,
  onMobileClose,
  collapsed,
  onToggleCollapse,
}) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onMobileClose}
        aria-hidden
      />

      <aside
        className={`relative z-50 hidden h-full min-h-0 shrink-0 flex-col overflow-hidden border-r border-[var(--color-line)] bg-[#0a4448] text-white transition-[width] duration-300 ease-in-out lg:flex ${
          collapsed ? "w-14" : "w-64"
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0a4448] text-white transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent onMobileClose={onMobileClose} />
      </aside>
    </>
  )
}

function SidebarContent({ collapsed = false, onToggleCollapse, onMobileClose }) {
  const { locale, setLocale, t } = useLocale()
  const nav = [
    {
      section: t.nav.ops,
      items: [
        {
          to: "/citizen",
          label: t.nav.citizen,
          hint: t.nav.citizenHint,
          icon: SIDEBAR_ICONS.citizen,
        },
        {
          to: "/verify",
          label: t.nav.verify,
          hint: t.nav.verifyHint,
          icon: SIDEBAR_ICONS.verify,
        },
      ],
    },
    {
      section: t.nav.analysis,
      items: [
        {
          to: "/dashboard/map",
          label: t.nav.map,
          hint: t.nav.mapHint,
          icon: SIDEBAR_ICONS.map,
        },
        {
          to: "/dashboard/priorities",
          label: t.nav.priorities,
          hint: t.nav.prioritiesHint,
          icon: SIDEBAR_ICONS.priorities,
          soon: true,
        },
      ],
    },
  ]

  return (
    <>
      <div
        className={`flex h-14 items-center border-b border-white/10 ${
          collapsed ? "justify-center px-0" : "justify-between gap-2 px-3"
        }`}
      >
        <div
          className={`min-w-0 overflow-hidden whitespace-nowrap transition-opacity duration-150 ${
            collapsed ? "hidden" : "flex-1 opacity-100"
          }`}
        >
          <p className="font-display text-xl font-extrabold tracking-tight">SZLL WAY</p>
          <p className="truncate text-[11px] text-white/65">{t.brandSubtitle}</p>
        </div>

        {onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden size-8 shrink-0 items-center justify-center text-white/85 hover:text-white lg:inline-flex"
            aria-label={collapsed ? t.expand : t.collapse}
            title={collapsed ? t.expand : t.collapse}
          >
            <SidebarIcon
              src={collapsed ? SIDEBAR_ICONS.expand : SIDEBAR_ICONS.collapse}
              alt=""
              className="opacity-80"
            />
          </button>
        ) : null}

        {onMobileClose ? (
          <button
            type="button"
            onClick={onMobileClose}
            className="inline-flex size-8 shrink-0 items-center justify-center text-white/85 hover:text-white lg:hidden"
            aria-label={t.menuClose}
          >
            <SidebarIcon src={SIDEBAR_ICONS.close} alt="" className="opacity-80" />
          </button>
        ) : null}
      </div>

      <nav className={`flex-1 overflow-y-auto overflow-x-hidden py-3 ${collapsed ? "px-1" : "px-2"}`}>
        {nav.map((group) => (
          <div key={group.section} className="mb-4">
            <p
              className={`mb-1.5 px-2 text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase transition-opacity duration-150 ${
                collapsed ? "h-0 overflow-hidden opacity-0" : "opacity-100"
              }`}
            >
              {group.section}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onMobileClose}
                    title={item.label}
                    className={({ isActive }) =>
                      `flex items-center rounded-xl transition-colors ${
                        collapsed ? "justify-center px-1 py-2.5" : "gap-2.5 px-3 py-2.5"
                      } ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "text-white/75 hover:bg-white/8 hover:text-white"
                      }`
                    }
                  >
                    <SidebarIcon src={item.icon} alt="" className={collapsed ? "opacity-95" : ""} />
                    <span
                      className={`min-w-0 overflow-hidden transition-opacity duration-150 ${
                        collapsed ? "w-0 opacity-0" : "w-auto flex-1 opacity-100"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2 whitespace-nowrap">
                        <span className="text-sm font-semibold">{item.label}</span>
                        {item.soon ? (
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">
                            {t.nav.soon}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block whitespace-nowrap text-[11px] text-white/45">
                        {item.hint}
                      </span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={`border-t border-white/10 transition-opacity duration-150 ${
          collapsed ? "px-1 py-2" : "px-3 py-3"
        }`}
      >
        <div
          className={`inline-flex w-full overflow-hidden rounded-lg border border-white/15 bg-white/5 ${
            collapsed ? "flex-col" : ""
          }`}
          role="group"
          aria-label="Language"
          title="KO / EN"
        >
          <button
            type="button"
            onClick={() => setLocale("ko")}
            className={`${collapsed ? "px-1 py-1.5 text-[10px]" : "flex-1 px-2.5 py-1.5 text-xs"} font-bold transition ${
              locale === "ko"
                ? "bg-white/20 text-white"
                : "text-white/65 hover:bg-white/10 hover:text-white"
            }`}
          >
            KO
          </button>
          <button
            type="button"
            onClick={() => setLocale("en")}
            className={`${collapsed ? "px-1 py-1.5 text-[10px]" : "flex-1 px-2.5 py-1.5 text-xs"} font-bold transition ${
              locale === "en"
                ? "bg-white/20 text-white"
                : "text-white/65 hover:bg-white/10 hover:text-white"
            }`}
          >
            EN
          </button>
        </div>
        <p
          className={`mt-2 text-[11px] text-white/45 transition-opacity duration-150 ${
            collapsed ? "hidden" : "block"
          }`}
        >
          {t.brandSubtitle}
        </p>
        <a
          href="https://icons8.com"
          target="_blank"
          rel="noreferrer"
          className={`mt-1.5 block text-[10px] text-white/30 hover:text-white/55 ${
            collapsed ? "hidden" : "block"
          }`}
        >
          Icons by Icons8
        </a>
      </div>
    </>
  )
}
