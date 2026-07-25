import "./dashboard-v2.css"
import useDashboardData from "./hooks/useDashboardData"
import { DashboardProvider, useDashboard } from "./state/DashboardContext"
import Header from "./components/Header"
import KpiStrip from "./components/KpiStrip"
import SideNav from "./components/SideNav"
import MapView from "./map/MapView"
import RightRail from "./panel/RightRail"
import LatentView from "./views/LatentView"
import BuildingView from "./views/BuildingView"

function Body() {
  const { view } = useDashboard()
  return (
    <div className="flex flex-1 min-h-0">
      <SideNav />
      {view === "map" && (
        <>
          <main className="relative flex-1 min-w-0 p-3">
            <MapView />
          </main>
          <RightRail />
        </>
      )}
      {view === "latent" && <LatentView />}
      {view === "building" && <BuildingView />}
    </div>
  )
}

export default function DashboardV2() {
  const { data, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="dbv2 flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[var(--ab-hairline)] border-t-[var(--ab-primary)]" />
          <p className="text-[13px] text-[var(--ab-muted)]">데이터 불러오는 중…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dbv2 flex h-screen items-center justify-center">
        <div className="dbv2-card max-w-sm px-6 py-5 text-center">
          <p className="text-[14px] font-semibold text-[var(--ab-ink)] mb-1">데이터를 불러오지 못했습니다</p>
          <p className="text-[12px] text-[var(--ab-muted)]">
            {error} — <code>scripts/analysis/build_dashboard_data.py</code>를 먼저 실행하세요.
          </p>
        </div>
      </div>
    )
  }

  return (
    <DashboardProvider data={data}>
      <div className="dbv2 flex h-screen flex-col">
        <Header />
        <Body />
        <KpiStrip />
      </div>
    </DashboardProvider>
  )
}
