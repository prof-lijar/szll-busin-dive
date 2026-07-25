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

function matchRoute(routePath, currentPath) {
  if (routePath === currentPath) return { matches: true, params: {} }

  if (routePath.includes(":")) {
    const routeParts = routePath.split("/")
    const currentParts = currentPath.split("/")

    if (routeParts.length !== currentParts.length) return { matches: false, params: {} }

    const params = {}
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(":")) {
        const paramName = routeParts[i].slice(1)
        params[paramName] = currentParts[i]
      } else if (routeParts[i] !== currentParts[i]) {
        return { matches: false, params: {} }
      }
    }
    return { matches: true, params }
  }

  return { matches: false, params: {} }
}

export function Route({ path, children }) {
  const { path: current } = useRouter()
  const { matches, params } = matchRoute(path, current)

  if (!matches) return null

  if (typeof children === "function") {
    return children(params)
  }

  return children
}

export function useParams(routePath) {
  const { path: current } = useRouter()
  const { params } = matchRoute(routePath, current)
  return params
}

export function Navigate({ to }) {
  const { navigate, path } = useRouter()
  useEffect(() => {
    if (path !== to) navigate(to)
  }, [navigate, path, to])
  return null
}
