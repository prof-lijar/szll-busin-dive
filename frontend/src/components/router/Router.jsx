import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react"

const RouterContext = createContext({ path: "/", navigate: () => {} })

function getPath() {
  return window.location.pathname || "/"
}

function subscribe(callback) {
  window.addEventListener("popstate", callback)
  return () => window.removeEventListener("popstate", callback)
}

export function Router({ children }) {
  const path = useSyncExternalStore(subscribe, getPath, () => "/")

  const value = useMemo(
    () => ({
      path,
      navigate: (to) => {
        if (to === path) return
        window.history.pushState({}, "", to)
        window.dispatchEvent(new PopStateEvent("popstate"))
      },
    }),
    [path],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  return useContext(RouterContext)
}

export function Route({ path, children }) {
  const { path: current } = useRouter()
  if (current !== path) return null
  return children
}

export function Navigate({ to }) {
  const { navigate, path } = useRouter()
  useEffect(() => {
    if (path !== to) navigate(to)
  }, [navigate, path, to])
  return null
}
