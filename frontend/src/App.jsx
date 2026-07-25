import { Navigate, Route, Router, useRouter } from "./components/router/Router"
import MapPage from "./pages/dashboard/MapPage"
import CitizenView from "./components/citizen/CitizenView"
import VerifyView from "./components/verify/VerifyView"
import AdminLayout from "./layouts/AdminLayout"
import { useLocale } from "./i18n/LocaleContext"
import MainPage from "./pages/main/MainPage"
import DashboardV2 from "./dashboard-v2"

function LegacyShell({ title, subtitle, flush = false, children }) {
  return (
    <AdminLayout title={title} subtitle={subtitle} flush={flush}>
      {flush ? (
        <div className="h-full min-h-0">{children}</div>
      ) : (
        <div className="mx-auto max-w-[1600px]">{children}</div>
      )}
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
      <Route path="/dashboard-v2">
        <DashboardV2 />
      </Route>
      <Route path="/dashboard/map">
        <MapPage />
      </Route>
      <Route path="/dashboard/priorities">
        <Navigate to="/dashboard/map" />
      </Route>
      <Route path="/citizen">
        <LegacyShell flush>
          <CitizenView />
        </LegacyShell>
      </Route>
      <Route path="/verify">
        <LegacyShell
          title={t.verifyPage.title}
          subtitle={t.verifyPage.subtitle || t.facilityAnalysisPage?.subtitle}
          flush
        >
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
