import { useEffect } from "react"
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
  Polyline,
} from "react-leaflet"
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
    html: `<div class="adive-marker facility-analysis${emphasize ? " is-selected is-pair" : ""}">${FACILITY_EMOJI[category] ?? "•"}</div>`,
    iconSize: emphasize ? [36, 36] : [24, 24],
    iconAnchor: emphasize ? [18, 18] : [12, 12],
    popupAnchor: [0, -14],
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

/** Fit drop-off + nearest facility in view (or fly to drop-off). */
function FocusPair({ selected, focusNonce, panelWidth = 352 }) {
  const map = useMap()

  useEffect(() => {
    if (!selected?.center) return

    const rightPad = Math.min(panelWidth + 24, Math.floor(window.innerWidth * 0.45))
    const padding = {
      paddingTopLeft: [36, 72],
      paddingBottomRight: [rightPad, 36],
      maxZoom: 17,
      animate: true,
      duration: 0.6,
    }

    const nf = selected.nearestFacility
    if (nf?.lat != null && nf?.lng != null) {
      const bounds = L.latLngBounds([
        selected.center,
        [nf.lat, nf.lng],
      ])
      map.fitBounds(bounds, padding)
      return
    }

    map.flyTo(selected.center, Math.max(map.getZoom(), 16), { duration: 0.55 })
  }, [
    map,
    selected?.id,
    selected?.center,
    selected?.nearestFacility?.lat,
    selected?.nearestFacility?.lng,
    focusNonce,
    panelWidth,
  ])

  return null
}

export default function FacilityAnalysisMap({
  places,
  facilities,
  facilityType,
  bounds,
  selectedId,
  focusNonce = 0,
  panelWidth = 352,
  layoutKey,
  className = "",
}) {
  const { locale, t } = useLocale()
  const p = t.facilityAnalysisPage
  const selected = places.find((x) => x.id === selectedId) ?? null
  const nearestId = selected?.nearestFacility?.id
  const pairActive = Boolean(selected?.nearestFacility)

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
        <FocusPair selected={selected} focusNonce={focusNonce} panelWidth={panelWidth} />

        {places.map((place) => {
          const isSel = place.id === selectedId
          return (
            <CircleMarker
              key={place.id}
              center={place.center}
              radius={isSel ? 14 : place.isGap ? 7 : 5}
              pathOptions={{
                color: isSel ? "#0a4448" : place.isGap ? "#b42318" : "#1a7f4b",
                weight: isSel ? 4 : 1.5,
                fillColor: isSel ? "#e26d2a" : place.isGap ? "#c45c1a" : "#1a7f4b",
                fillOpacity: isSel ? 0.95 : 0.55,
              }}
            >
              <Popup>
                <div className="min-w-40 text-sm" lang={locale === "en" ? "en" : "ko"}>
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
            positions={[
              selected.center,
              [selected.nearestFacility.lat, selected.nearestFacility.lng],
            ]}
            pathOptions={{
              color: "#0a4448",
              weight: 4,
              dashArray: "6 8",
              opacity: 0.9,
            }}
          />
        ) : null}

        {pairActive && selected.nearestFacility ? (
          <CircleMarker
            center={[selected.nearestFacility.lat, selected.nearestFacility.lng]}
            radius={22}
            pathOptions={{
              color: "#0f6b6a",
              weight: 2,
              fillColor: "#0f6b6a",
              fillOpacity: 0.18,
            }}
            interactive={false}
          />
        ) : null}

        {facilities.map((f) => {
          const isPair = f.id === nearestId
          return (
            <Marker
              key={f.id}
              position={[f.lat, f.lng]}
              icon={facilityIcon(facilityType, isPair)}
              zIndexOffset={isPair ? 800 : 0}
            >
              <Popup>
                <div className="min-w-40 text-sm">
                  <strong>{f.facility_name}</strong>
                  <div className="mt-0.5 text-xs opacity-80">{f.address}</div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
