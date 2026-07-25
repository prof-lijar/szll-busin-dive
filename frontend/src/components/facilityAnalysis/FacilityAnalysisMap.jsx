import { useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap, Polyline } from "react-leaflet"
import L from "leaflet"
import { BUSAN_CENTER } from "../../data/mockData"
import { useLocale } from "../../i18n/LocaleContext"

const FACILITY_EMOJI = {
  toilet: "♿",
  parking: "P",
  elevator: "🛗",
  store: "🛍️",
  restaurant: "🍽",
}

function facilityIcon(category, emphasize) {
  return L.divIcon({
    className: "",
    html: `<div class="adive-marker facility-analysis${emphasize ? " is-selected" : ""}">${FACILITY_EMOJI[category] ?? "•"}</div>`,
    iconSize: emphasize ? [30, 30] : [24, 24],
    iconAnchor: emphasize ? [15, 15] : [12, 12],
    popupAnchor: [0, -12],
  })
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

function FitBounds({ bounds }) {
  const map = useMap()
  const key = bounds
    ? `${bounds[0][0]},${bounds[0][1]},${bounds[1][0]},${bounds[1][1]}`
    : ""

  useEffect(() => {
    if (!bounds || !key) return
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 15 })
  }, [map, key]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

function FocusSelected({ selected }) {
  const map = useMap()
  useEffect(() => {
    if (!selected?.center) return
    map.flyTo(selected.center, Math.max(map.getZoom(), 15), { duration: 0.55 })
  }, [map, selected])
  return null
}

export default function FacilityAnalysisMap({
  places,
  facilities,
  facilityType,
  bounds,
  selectedId,
  layoutKey,
  className = "",
}) {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage
  const selected = places.find((x) => x.id === selectedId) ?? null
  const nearestId = selected?.nearestFacility?.id

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <MapContainer
        center={[BUSAN_CENTER.lat, BUSAN_CENTER.lng]}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapResizeFix layoutKey={layoutKey} />
        <FitBounds bounds={bounds} />
        <FocusSelected selected={selected} />

        {places.map((place) => {
          const isSel = place.id === selectedId
          return (
            <CircleMarker
              key={place.id}
              center={place.center}
              radius={isSel ? 11 : place.isGap ? 7 : 5}
              pathOptions={{
                color: isSel ? "#0a4448" : place.isGap ? "#b42318" : "#1a7f4b",
                weight: isSel ? 3 : 1.5,
                fillColor: place.isGap ? "#c45c1a" : "#1a7f4b",
                fillOpacity: isSel ? 0.85 : 0.55,
              }}
            >
              <Popup>
                <div className="min-w-40 text-sm">
                  <strong>{place.placeName}</strong>
                  <div className="mt-1 text-xs opacity-80">
                    {p?.demandCount ?? "Demand"}: {place.demandCount}
                  </div>
                  <div className="text-xs opacity-80">
                    {p?.nearestFacility ?? "Nearest"}: {place.nearestName ?? "—"} (
                    {Math.round(place.nearestM)} m)
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          )
        })}

        {selected?.nearestFacility ? (
          <Polyline
            positions={[selected.center, [selected.nearestFacility.lat, selected.nearestFacility.lng]]}
            pathOptions={{ color: "#0a4448", weight: 2, dashArray: "4 6", opacity: 0.7 }}
          />
        ) : null}

        {facilities.map((f) => (
          <Marker
            key={f.id}
            position={[f.lat, f.lng]}
            icon={facilityIcon(facilityType, f.id === nearestId)}
          >
            <Popup>
              <div className="min-w-40 text-sm">
                <strong>{f.facility_name}</strong>
                <div className="mt-0.5 text-xs opacity-80">{f.address}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
