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

/** 대략 거리(m) — 부산 스케일용 평면 근사 */
function approxDistM(a, b) {
  const dy = (a.lat - b.lat) * 111_320
  const dx = (a.lng - b.lng) * 91_000
  return Math.hypot(dx, dy)
}

/** 데이터가 가장 몰린 지점 (이웃 수 기준) */
function densestCenter(places, radiusM = 700) {
  if (!places?.length) return null
  if (places.length === 1) return { lat: places[0].lat, lng: places[0].lng }

  let bestIdx = 0
  let bestCount = -1
  for (let i = 0; i < places.length; i++) {
    let count = 0
    const p = places[i]
    for (let j = 0; j < places.length; j++) {
      if (approxDistM(p, places[j]) <= radiusM) count += 1
    }
    if (count > bestCount) {
      bestCount = count
      bestIdx = i
    }
  }

  const hub = places[bestIdx]
  return { lat: hub.lat, lng: hub.lng }
}

/** 오른쪽 패널을 가리면, 보이는 영역 중앙에 오도록 중심을 보정 */
function centerForVisibleArea(map, latlng, zoom, padRight = 0) {
  if (!padRight) return L.latLng(latlng.lat, latlng.lng)
  const projected = map.project([latlng.lat, latlng.lng], zoom)
  return map.unproject(projected.add([padRight / 2, 0]), zoom)
}

/** 선택된 장소로만 flyTo */
function MapFocus({ place, padRight = 0 }) {
  const map = useMap()
  useEffect(() => {
    if (!place) return
    const zoom = Math.max(map.getZoom(), DENSITY_ZOOM)
    const target = centerForVisibleArea(map, place, zoom, padRight)
    map.flyTo(target, zoom, { duration: 0.65 })
  }, [place, map, padRight])
  return null
}

/** 데이터 밀집 지점 → 보이는 영역 중앙 + 살짝 더 줌 */
const DENSITY_ZOOM = 16

function FitPlaces({ places, enabled, padRight = 0 }) {
  const map = useMap()
  const key = useMemo(() => {
    if (!places?.length) return ""
    return places.map((p) => `${p.id}:${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join("|")
  }, [places])

  useEffect(() => {
    if (!enabled || !places?.length || !key) return
    const center = densestCenter(places)
    if (!center) return
    const timer = window.setTimeout(() => {
      const target = centerForVisibleArea(map, center, DENSITY_ZOOM, padRight)
      map.flyTo(target, DENSITY_ZOOM, { duration: 0.75 })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [map, key, enabled, places, padRight])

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
  className = "",
  scrollWheelZoom = true,
  showLegend = true,
  layoutKey,
  padRight = 0,
}) {
  const { locale, t } = useLocale()
  const c = t.citizenPage

  const selectedPlace = useMemo(
    () => (selectedId ? places.find((x) => x.id === selectedId) : null),
    [selectedId, places],
  )

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[var(--color-line)] ${className}`}>
      <MapContainer
        center={[BUSAN_CENTER.lat, BUSAN_CENTER.lng]}
        zoom={DENSITY_ZOOM}
        scrollWheelZoom={scrollWheelZoom}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapResizeFix layoutKey={layoutKey} />
        <FitPlaces places={places} enabled={!selectedPlace} padRight={padRight} />
        <MapFocus place={selectedPlace} padRight={padRight} />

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
