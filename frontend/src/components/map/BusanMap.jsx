import { useEffect, useMemo } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import { BUSAN_CENTER } from "../../data/mockData"
import { enumLabel, localizePlace, useLocale } from "../../i18n/LocaleContext"

const TYPE_EMOJI = {
  restaurant: "🍽",
  restroom: "♿",
  parking: "P",
  charging: "⚡",
  duribal: "🚕",
  store: "🏪",
  elevator: "🛗",
}

function markerIcon(type, selected) {
  return L.divIcon({
    className: "",
    html: `<div class="adive-marker ${type}${selected ? " is-selected" : ""}">${TYPE_EMOJI[type] ?? "•"}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  })
}

function MapFocus({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (!center) return
    map.flyTo(center, zoom ?? Math.max(map.getZoom(), 14), { duration: 0.7 })
  }, [center, zoom, map])
  return null
}

function MapResizeFix({ layoutKey }) {
  const map = useMap()
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 320)
    const onResize = () => map.invalidateSize()
    window.addEventListener("resize", onResize)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("resize", onResize)
    }
  }, [map, layoutKey])
  return null
}

export default function BusanMap({
  places,
  selectedId,
  onSelectPlace,
  focus,
  className = "",
  scrollWheelZoom = true,
  showLegend = true,
  layoutKey,
}) {
  const { locale, t } = useLocale()
  const c = t.citizenPage

  const focusCenter = useMemo(() => {
    if (focus?.lat != null && focus?.lng != null) return [focus.lat, focus.lng]
    if (selectedId) {
      const p = places.find((x) => x.id === selectedId)
      if (p) return [p.lat, p.lng]
    }
    return [BUSAN_CENTER.lat, BUSAN_CENTER.lng]
  }, [focus, selectedId, places])

  const focusZoom = focus?.zoom ?? (selectedId ? 14 : 12)

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[var(--color-line)] ${className}`}>
      <MapContainer
        center={[BUSAN_CENTER.lat, BUSAN_CENTER.lng]}
        zoom={12}
        scrollWheelZoom={scrollWheelZoom}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapResizeFix layoutKey={layoutKey} />
        <MapFocus center={focusCenter} zoom={focusZoom} />

        {places.map((place) => {
          const loc = localizePlace(place, locale)
          return (
            <Marker
              key={place.id}
              position={[place.lat, place.lng]}
              icon={markerIcon(place.type, place.id === selectedId)}
              eventHandlers={{
                click: () => onSelectPlace?.(place.id),
              }}
            >
              <Popup>
                <div className="min-w-40 text-sm">
                  <strong>{loc.name}</strong>
                  <div className="text-xs opacity-80">
                    {enumLabel(t, "category", place.category, place.category)}
                  </div>
                  <div className="mt-1 text-xs">{loc.address}</div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {showLegend ? (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[500] flex flex-wrap gap-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] shadow-sm">
          <Legend swatch="bg-[#0f6b6a]" label={c.layers?.restaurant ?? c.layerRestaurant} />
          <Legend swatch="bg-[#2f6fed]" label={c.layers?.restroom ?? c.layerRestroom} />
          <Legend swatch="bg-[#5b4b8a]" label={c.layers?.parking ?? c.layerParking} />
          <Legend swatch="bg-[#e26d2a]" label={c.layers?.charging ?? c.layerCharging} />
        </div>
      ) : null}
    </div>
  )
}

function Legend({ swatch, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink-soft)]">
      <span className={`size-2.5 rounded-full ${swatch}`} />
      {label}
    </span>
  )
}
