import { Navigate, Route, Router, useRouter } from "./components/router/Router"
import MapPage from "./pages/dashboard/MapPage"
import PrioritiesPlaceholderPage from "./pages/dashboard/PrioritiesPlaceholderPage"
import CitizenView from "./components/citizen/CitizenView"
import DashboardView from "./components/dashboard/DashboardView"
import VerifyView from "./components/verify/VerifyView"
import AdminLayout from "./layouts/AdminLayout"

function LegacyShell({ title, subtitle, children }) {
  return (
    <AdminLayout title={title} subtitle={subtitle}>
      <div className="mx-auto max-w-[1600px]">{children}</div>
    </AdminLayout>
  )
}

function Routes() {
  const { path } = useRouter()

  if (path === "/" || path === "") {
    return <Navigate to="/dashboard/map" />
  }

  return (
    <>
      <Route path="/dashboard/map">
        <MapPage />
      </Route>
      <Route path="/dashboard/priorities">
        <PrioritiesPlaceholderPage />
      </Route>
      <Route path="/dashboard/demand">
        <LegacyShell title="수요 대시보드" subtitle="두리발 운행 패턴 · mock">
          <DashboardView />
        </LegacyShell>
      </Route>
      <Route path="/citizen">
        <LegacyShell title="시민 여정" subtitle="목적지 검색 · 접근성 확인">
          <CitizenView />
        </LegacyShell>
      </Route>
      <Route path="/verify">
        <LegacyShell title="현장 검증" subtitle="검증 대상 · 입력 UI">
          <VerifyView />
        </LegacyShell>
      </Route>
    </>
  )
}

export default function App() {
  return (
    <Router>
      <Routes />
    </Router>
  )
}
