import { Navigate, Route, Router, useRouter } from "./components/router/Router"
import MapPage from "./pages/dashboard/MapPage"
import PrioritiesPlaceholderPage from "./pages/dashboard/PrioritiesPlaceholderPage"
import CitizenView from "./components/citizen/CitizenView"
import VerifyView from "./components/verify/VerifyView"
import AdminLayout from "./layouts/AdminLayout"
import { useLocale } from "./i18n/LocaleContext"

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
      <Route path="/dashboard/map">
        <MapPage />
      </Route>
      <Route path="/dashboard/priorities">
        <PrioritiesPlaceholderPage />
      </Route>
      <Route path="/citizen">
        <LegacyShell title={t.citizenPage.title} subtitle={t.citizenPage.subtitle}>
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
