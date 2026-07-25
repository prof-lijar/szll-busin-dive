import { useEffect, useState } from "react"
import Sidebar from "../components/layout/Sidebar"
import { useLocale } from "../i18n/LocaleContext"

const COLLAPSE_KEY = "szll-sidebar-collapsed"

export default function AdminLayout({ children, flush = false }) {
  const { t } = useLocale()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === "1"
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0")
    } catch {
      /* ignore */
    }
  }, [collapsed])

  return (
    <div className="flex h-svh overflow-hidden bg-[#e9eef0]">
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
      />
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="absolute left-3 top-3 z-30 inline-flex size-9 items-center justify-center rounded-lg border border-[var(--color-line)] bg-white/95 text-[var(--color-ink)] shadow-sm lg:hidden"
          aria-label={t.menuOpen}
        >
          ☰
        </button>
        <main
          className={`min-h-0 flex-1 overflow-auto text-[var(--color-ink)] ${
            flush ? "p-0" : "px-4 py-3 sm:px-6 sm:py-4"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
