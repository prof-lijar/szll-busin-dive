import { Navigate, Route, Router, useRouter } from "./components/router/Router"
import MapPage from "./pages/dashboard/MapPage"
import PrioritiesPlaceholderPage from "./pages/dashboard/PrioritiesPlaceholderPage"
import CitizenView from "./components/citizen/CitizenView"
import VerifyView from "./components/verify/VerifyView"
import AdminLayout from "./layouts/AdminLayout"

function LegacyShell({ children, flush = false }) {
  return (
    <AdminLayout flush={flush}>
      {flush ? children : <div className="mx-auto max-w-[1600px]">{children}</div>}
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
      <Route path="/citizen">
        <LegacyShell flush>
          <CitizenView />
        </LegacyShell>
      </Route>
      <Route path="/verify">
        <LegacyShell>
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
