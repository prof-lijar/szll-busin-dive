import { createContext, useContext, useMemo, useState } from "react"

const DashboardContext = createContext(null)

export function DashboardProvider({ data, children }) {
  const [view, setView] = useState("map") // map | latent | building  (left nav)
  const [selectedDong, setSelectedDong] = useState(null) // dong name or null
  const [tab, setTab] = useState("ranking") // detail | ranking | survey | matrix
  const [layers, setLayers] = useState({
    attractions: false,
    toilet: false,
    parking: false,
    charging: false,
    elevator: false,
    bf_store: false,
  })
  const [viewMode, setViewMode] = useState("dong") // dong | grid
  const [overlay, setOverlay] = useState({ gap: true, cancel: false }) // { gap: boolean, cancel: boolean }
  const [showChargerRadius, setShowChargerRadius] = useState(false) // F9

  const toggleOverlay = (key) => {
    setOverlay((prev) => (typeof prev === "object" && prev !== null ? { ...prev, [key]: !prev[key] } : { gap: key === "gap", cancel: key === "cancel" }))
  }

  const dongByName = useMemo(() => {
    const m = {}
    for (const d of data.summary.dongs) m[d.name] = d
    return m
  }, [data])

  const value = useMemo(
    () => ({
      data,
      dongByName,
      selectedDong,
      selectDong: (name) => {
        setSelectedDong(name)
        if (name) setTab("detail")
      },
      view,
      setView,
      tab,
      setTab,
      layers,
      toggleLayer: (k) => setLayers((l) => ({ ...l, [k]: !l[k] })),
      viewMode,
      setViewMode,
      overlay,
      setOverlay,
      toggleOverlay,
      showChargerRadius,
      setShowChargerRadius,
    }),
    [data, dongByName, view, selectedDong, tab, layers, viewMode, overlay, showChargerRadius],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}

export function useDashboard() {
  return useContext(DashboardContext)
}
