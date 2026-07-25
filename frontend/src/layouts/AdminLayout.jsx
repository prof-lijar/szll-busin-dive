import { useEffect, useState } from "react"
import Sidebar from "../components/layout/Sidebar"
import Header from "../components/layout/Header"

const COLLAPSE_KEY = "szll-sidebar-collapsed"

export default function AdminLayout({ title, subtitle, headerActions, flush = false, children }) {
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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header
          title={title}
          subtitle={subtitle}
          onMenu={() => setMobileOpen(true)}
          actions={headerActions}
        />
        <main
          className={`min-h-0 flex-1 text-[var(--color-ink)] ${
            flush
              ? "overflow-hidden p-0"
              : "overflow-auto px-4 py-3 sm:px-6 sm:py-4"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
