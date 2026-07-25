import { Navigate, Route, Router, useRouter } from "./components/router/Router"
import MapPage from "./pages/dashboard/MapPage"
import PrioritiesPlaceholderPage from "./pages/dashboard/PrioritiesPlaceholderPage"
import CitizenView from "./components/citizen/CitizenView"
import DashboardView from "./components/dashboard/DashboardView"
import VerifyView from "./components/verify/VerifyView"
import AdminLayout from "./layouts/AdminLayout"
import { useLocale } from "./i18n/LocaleContext"
import MainPage from "./pages/main/MainPage"

function LegacyShell({ title, subtitle, children }) {
  return (
    <AdminLayout title={title} subtitle={subtitle}>
      <div className="mx-auto max-w-[1600px]">{children}</div>
    </AdminLayout>
  )
}

function Routes() {
  const { path } = useRouter()
  const { t } = useLocale()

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
        <LegacyShell title={t.demandPage.title} subtitle={t.demandPage.subtitle}>
          <DashboardView />
        </LegacyShell>
      </Route>
      <Route path="/citizen">
        <LegacyShell title={t.citizenPage.title} subtitle={t.citizenPage.subtitle}>
          <CitizenView />
        </LegacyShell>
      </Route>
      <Route path="/verify">
        <LegacyShell title={t.verifyPage.title} subtitle={t.verifyPage.subtitle}>
          <VerifyView />
        </LegacyShell>
      </Route>
      <Route path="/main">
        <MainPage />
      </Route>
      <Route path="/main/guide">
        <MainPage />
      </Route>
      <Route path="/main/home">
        <MainPage />
      </Route>
      <Route path="/main/explore">
        <MainPage />
      </Route>
      <Route path="/main/planner">
        <MainPage />
      </Route>
      <Route path="/main/community">
        <MainPage />
      </Route>
      <Route path="/main/profile">
        <MainPage />
      </Route>
      <Route path="/main/place/:id">
        <MainPage />
      </Route>
      <Route path="/main/navigation">
        <MainPage />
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
