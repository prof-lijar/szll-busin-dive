import { useState, useMemo, useEffect } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "../../components/router/Router"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import {
  Search,
  Star,
  MapPin,
  Heart,
  FolderHeart,
  LayoutGrid,
  Map as MapIconLucide,
  SlidersHorizontal,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Compass,
  X,
  ExternalLink,
  Sparkles,
  Palmtree,
  ArrowUpDown,
  RotateCcw,
  Check,
  Footprints,
  Bus,
  BadgeCheck,
  Eye,
  Building2,
  Coffee,
  Trees,
  Utensils,
  Filter,
  Landmark,
  Accessibility,
  Car,
  Zap,
  ShoppingBag,
  XCircle
} from "lucide-react"

const FACILITY_LABEL_MAP = {
  attractions: "관광지",
  toilet: "장애인 화장실",
  parking: "장애인 주차장",
  charging: "휠체어 충전소",
  elevator: "장애인용 승강기",
  bf_store: "무장애가게",
}

const FACILITY_COLOR_MAP = {
  attractions: "#e61e50",
  toilet: "#428bff",
  parking: "#460479",
  charging: "#ffb400",
  elevator: "#92174d",
  bf_store: "#00a699",
}

const DEFAULT_ATTRACTION_IMAGE = "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=600&h=400&fit=crop&auto=format"

// HAVERSINE DISTANCE HELPER (IN KM)
function getDistanceInKm(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// HELPER RENDER FUNCTION FOR FACILITY ICONS
function renderFacilityIcon(type, className = "w-3.5 h-3.5") {
  switch (type) {
    case "attractions":
      return <Landmark className={className} />
    case "toilet":
      return <Accessibility className={className} />
    case "parking":
      return <Car className={className} />
    case "charging":
      return <Zap className={className} />
    case "elevator":
      return <ArrowUpDown className={className} />
    case "bf_store":
      return <ShoppingBag className={className} />
    default:
      return <MapPin className={className} />
  }
}

// ICON STYLED ILLUSTRATION THUMBNAIL COMPONENT FOR FACILITIES
function FacilityThumbnail({ dest }) {
  if (dest.type === "attractions" && dest.image) {
    return <img src={dest.image} alt={dest.title} className="w-full h-full object-cover block" />
  }

  const color = FACILITY_COLOR_MAP[dest.type] || "#428bff"

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden select-none"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${color}20 0%, ${color}05 75%), linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:10px_10px]" />
      
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg border border-white/80 relative z-10 transition-transform duration-300 group-hover:scale-110"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
          color: "#ffffff",
          boxShadow: `0 8px 20px -4px ${color}66`,
        }}
      >
        {renderFacilityIcon(dest.type, "w-8 h-8 text-white stroke-[2.2]")}
      </div>

      <span className="text-xs font-extrabold tracking-tight mt-2.5 relative z-10 text-slate-700">
        {dest.category}
      </span>
    </div>
  )
}

// CUSTOM LEAFLET MARKER ICON GENERATOR FOR ATTRACTION PHOTOS (100% CIRCULAR)
const createImageMarkerIcon = (imageUrl, rating, isActive) => {
  return L.divIcon({
    className: "custom-leaflet-marker-wrapper",
    html: `
      <div class="leaflet-image-marker ${isActive ? "is-active" : ""}" style="width:44px; height:44px; min-width:44px; min-height:44px; max-width:44px; max-height:44px; aspect-ratio:1/1; border-radius:50%; border:3px solid ${isActive ? "#FF6347" : "#ffffff"}; box-shadow:0 6px 18px rgba(0,0,0,0.3); position:relative; background:#ffffff; overflow:visible; box-sizing:border-box;">
        <img src="${imageUrl}" style="width:100%; height:100%; min-width:100%; min-height:100%; aspect-ratio:1/1; border-radius:50%; object-fit:cover; display:block; box-sizing:border-box;" alt="" />
        <span class="star-badge" style="position:absolute; bottom:-3px; right:-5px; background:#1A6FEB; color:white; font-size:9px; font-weight:800; padding:1px 4px; border-radius:999px; border:1.5px solid white; white-space:nowrap; box-shadow:0 2px 5px rgba(0,0,0,0.25);">★ ${rating}</span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  })
}

// CUSTOM LEAFLET FACILITY MARKER ICON GENERATOR (COLOR-CODED CIRCLE WITH MATCHING ICON)
const createFacilityMarkerIcon = (type, isActive) => {
  const color = FACILITY_COLOR_MAP[type] || "#428bff"
  
  let svgIcon = ""
  switch (type) {
    case "toilet":
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 1 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg>`
      break
    case "parking":
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 3C2.1 11.3 2 11.6 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`
      break
    case "charging":
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
      break
    case "elevator":
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>`
      break
    case "bf_store":
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`
      break
    default:
      svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
      break
  }

  const size = isActive ? 36 : 30
  const border = isActive ? "3px solid #1A6FEB" : "2px solid #ffffff"
  const scale = isActive ? "scale(1.15)" : "scale(1)"

  return L.divIcon({
    className: "custom-facility-marker-wrapper",
    html: `
      <div class="facility-icon-marker ${isActive ? "is-active" : ""}" style="width:${size}px; height:${size}px; min-width:${size}px; min-height:${size}px; max-width:${size}px; max-height:${size}px; aspect-ratio:1/1; border-radius:50%; border:${border}; background:${color}; color:#ffffff; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px ${color}66; transform:${scale}; transition:transform 0.2s ease, box-shadow 0.2s ease; cursor:pointer; box-sizing:border-box;">
        ${svgIcon}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  })
}

// MAP RE-CENTER UTILITY
function MapAutoFly({ center, zoom = 13 }) {
  const map = useMap()
  useEffect(() => {
    if (center && center.length === 2 && !isNaN(center[0]) && !isNaN(center[1])) {
      map.flyTo(center, zoom, { duration: 0.8 })
    }
  }, [center, zoom, map])
  return null
}

export default function ExploreView({ themeColor, bucketList = [], onToggleBucketList }) {
  const { navigate } = useRouter()

  // Read URL query mode (Supports strictly "grid" or "map")
  const initialViewMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const mode = params.get("view")
    return mode === "map" ? "map" : "grid"
  }, [])

  const [viewMode, setViewMode] = useState(initialViewMode) // "grid" | "map"
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDestinationId, setSelectedDestinationId] = useState(null)
  const [sortBy, setSortBy] = useState("recommended") // "recommended" | "accessibility" | "rating" | "distance"
  const [drawerDestination, setDrawerDestination] = useState(null)

  // Lock background scroll when modal is open
  useEffect(() => {
    if (drawerDestination) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [drawerDestination])

  // Real Data States
  const [rawAttractions, setRawAttractions] = useState([])
  const [rawFacilities, setRawFacilities] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  // Show/Hide Toggle Filters state for categories/facility types
  const [layerToggles, setLayerToggles] = useState({
    attractions: true,
    toilet: true,
    parking: true,
    charging: true,
    elevator: true,
    bf_store: true,
  })

  const toggleLayer = (key) => {
    setLayerToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  // Load Real Data from dashboard-v2 public JSON files
  useEffect(() => {
    let active = true
    async function loadData() {
      try {
        setLoadingData(true)
        const [attrRes, facRes] = await Promise.all([
          fetch("/dashboard-v2/data/attractions.json").catch(() => null),
          fetch("/dashboard-v2/data/facilities.json").catch(() => null),
        ])

        const attrData = attrRes && attrRes.ok ? await attrRes.json() : null
        const facData = facRes && facRes.ok ? await facRes.json() : null

        if (active) {
          if (attrData?.items) setRawAttractions(attrData.items)
          if (facData?.features) setRawFacilities(facData.features)
        }
      } catch (err) {
        console.error("Error loading real explore data:", err)
      } finally {
        if (active) setLoadingData(false)
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [])

  // Process Real Data into Unified Destinations List
  const allDestinations = useMemo(() => {
    const items = []

    // Pre-parse facilities coordinates for fast nearby calculation
    const parsedFacilities = rawFacilities.map((f, idx) => {
      if (!f.geometry?.coordinates || f.geometry.coordinates.length < 2) return null
      const [lng, lat] = f.geometry.coordinates
      if (!lat || !lng) return null
      return {
        id: `fac-raw-${idx}`,
        type: f.properties?.type || "toilet",
        name: f.properties?.name || "",
        dong: f.properties?.dong || "",
        lat,
        lng
      }
    }).filter(Boolean)

    // Helper to calculate nearby facilities for mini-map plotting
    const getNearbyPlottedFacilities = (itemLat, itemLng) => {
      if (!itemLat || !itemLng || parsedFacilities.length === 0) return []
      const nearby = []
      parsedFacilities.forEach((f) => {
        const distKm = getDistanceInKm(itemLat, itemLng, f.lat, f.lng)
        if (distKm <= 1.5) {
          const label = FACILITY_LABEL_MAP[f.type] || "편의시설"
          nearby.push({
            id: `modal-${f.id}`,
            type: f.type,
            label,
            name: f.name || `${f.dong} ${label}`,
            coords: [f.lat, f.lng],
            distKm,
            distMeters: Math.round(distKm * 1000)
          })
        }
      })
      nearby.sort((a, b) => a.distKm - b.distKm)
      return nearby
    }

    // 1. Map Attractions
    rawAttractions.forEach((item) => {
      if (!item.lat || !item.lng) return
      const cleanTitle = item.title ? item.title.replace(/\s*\([^)]*(?:한|영|중|일|간|번)[^)]*\)/g, "").trim() : "관광지"
      const hasAccessibility = Boolean(item.accessibility?.raw && item.accessibility?.has_data)
      const rawAcc = item.accessibility?.raw || ""

      const nearbyPlottedFacilities = getNearbyPlottedFacilities(item.lat, item.lng)

      // Calculate nearby text list for attractions missing direct accessibility info
      let nearbyFacilities = []
      if (!hasAccessibility && nearbyPlottedFacilities.length > 0) {
        const seenTypes = new Set()
        nearbyFacilities = nearbyPlottedFacilities.filter((f) => {
          if (seenTypes.has(f.type)) return false
          seenTypes.add(f.type)
          return true
        }).slice(0, 3).map((f) => ({
          type: f.type,
          label: f.label,
          text: `인근 ${f.label} (${f.distMeters}m)`
        }))
      }

      items.push({
        id: `attr-${item.id}`,
        numericId: item.id,
        title: cleanTitle,
        subtitle: item.subtitle || item.description_title || "",
        category: "관광지",
        type: "attractions",
        district: item.district || "부산광역시",
        address: item.address || item.place || item.district || "부산광역시",
        rating: (4.6 + (item.id % 4) * 0.1).toFixed(1),
        reviewsCount: 40 + (item.id % 200),
        distance: `${(1.0 + (item.id % 15) * 0.4).toFixed(1)} km`,
        time: `${Math.round(4 + (item.id % 15) * 1.5)}`,
        accessibility: hasAccessibility ? Math.min(100, Math.max(60, (item.accessibility.score || 8) * 10)) : 0,
        accessibilityRaw: rawAcc,
        hasAccessibility,
        nearbyFacilities,
        nearbyPlottedFacilities,
        coords: [item.lat, item.lng],
        image: item.image_url || item.thumbnail_url || DEFAULT_ATTRACTION_IMAGE,
        description: item.description || item.subtitle || item.description_title || item.address || "부산의 주요 관광 명소입니다.",
        badges: hasAccessibility ? ["장애인 편의시설 확인", item.district || "부산"] : ["정보 확인 필요"],
        facilities: hasAccessibility ? (item.accessibility.features?.length > 0 ? item.accessibility.features : [rawAcc]) : []
      })
    })

    // 2. Map Facilities
    rawFacilities.forEach((f, i) => {
      const p = f.properties
      if (!f.geometry?.coordinates || f.geometry.coordinates.length < 2) return
      const [lng, lat] = f.geometry.coordinates
      if (!lat || !lng) return

      const type = p.type || "toilet"
      const label = FACILITY_LABEL_MAP[type] || "편의시설"
      const nearbyPlottedFacilities = getNearbyPlottedFacilities(lat, lng)

      items.push({
        id: `fac-${type}-${i}`,
        numericId: i + 1000,
        title: p.name || `${p.dong || ""} ${label}`,
        subtitle: `${p.dong || "해운대구"} 위치`,
        category: label,
        type: type,
        district: p.dong || "해운대구",
        address: `${p.dong || "해운대구"} ${p.name || ""}`,
        rating: 4.8,
        reviewsCount: 25 + (i % 50),
        distance: `${(0.5 + (i % 20) * 0.2).toFixed(1)} km`,
        time: `${Math.round(3 + (i % 10) * 1.2)}`,
        accessibility: 100,
        accessibilityRaw: `${label} (검증된 무장애 인프라)`,
        hasAccessibility: true,
        nearbyFacilities: [],
        nearbyPlottedFacilities,
        coords: [lat, lng],
        image: null,
        description: `${p.dong || "해운대구"}에 위치한 교통약자 전용 ${label} 시설입니다.`,
        badges: [label, "무장애 인프라", p.dong || "해운대구"],
        facilities: [label, "Step-Free Access"]
      })
    })

    return items
  }, [rawAttractions, rawFacilities])

  // FILTER & SORT DESTINATIONS
  const filteredDestinations = useMemo(() => {
    return allDestinations.filter((item) => {
      // 1. Layer Show/Hide Toggle Filter
      if (layerToggles[item.type] === false) return false

      // 2. Category Tab Filter
      if (selectedCategory !== "All") {
        if (selectedCategory === "관광지" && item.type !== "attractions") return false
        if (selectedCategory !== "관광지" && item.category !== selectedCategory && item.type !== selectedCategory) return false
      }

      // 3. Search Query Filter
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase()
        const matchTitle = item.title.toLowerCase().includes(q)
        const matchDesc = item.description.toLowerCase().includes(q)
        const matchDist = item.district.toLowerCase().includes(q)
        const matchAddr = item.address.toLowerCase().includes(q)
        if (!matchTitle && !matchDesc && !matchDist && !matchAddr) return false
      }

      return true
    }).sort((a, b) => {
      if (sortBy === "accessibility") return b.accessibility - a.accessibility
      if (sortBy === "rating") return b.rating - a.rating
      if (sortBy === "distance") return parseFloat(a.distance) - parseFloat(b.distance)
      return 0
    })
  }, [allDestinations, layerToggles, selectedCategory, searchQuery, sortBy])

  // SELECTED DESTINATION FOR MAP FOCUS
  const selectedDestination = useMemo(() => {
    if (!selectedDestinationId) return filteredDestinations[0] || allDestinations[0] || { coords: [35.16, 129.16], title: "Haeundae" }
    return allDestinations.find((d) => d.id === selectedDestinationId) || filteredDestinations[0] || allDestinations[0]
  }, [allDestinations, filteredDestinations, selectedDestinationId])

  // BUCKET LIST HELPERS
  const isInBucketList = (placeId) => bucketList.some((item) => item.id === placeId)

  const handleToggleBucketListClick = (dest, e) => {
    if (e) e.stopPropagation()
    if (onToggleBucketList) onToggleBucketList(dest)
  }

  return (
    <div className="pb-24 md:pb-12 animate-fadeInUp max-w-[1400px] mx-auto min-h-screen">
      
      {/* HEADER & VIEW MODE SWITCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold mb-1.5">
            <BadgeCheck className="w-4 h-4 text-blue-600" /> 부산 무장애 관광 & 편의시설 데이터
          </div>
          <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 tracking-tight font-display">
            Explore Busan Accessibility
          </h1>
        </div>

        {/* View Mode Toggle: Grid Mode vs Map Mode */}
        <div className="flex bg-slate-200/80 p-1.5 rounded-2xl border border-slate-300/60 shadow-inner self-start sm:self-auto">
          <button
            onClick={() => setViewMode("grid")}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-none font-extrabold text-xs cursor-pointer transition-all ${
              viewMode === "grid"
                ? "bg-white text-blue-600 shadow-md"
                : "bg-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Grid View
          </button>
          
          <button
            onClick={() => setViewMode("map")}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-none font-extrabold text-xs cursor-pointer transition-all ${
              viewMode === "map"
                ? "bg-white text-blue-600 shadow-md"
                : "bg-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <MapIconLucide className="w-4 h-4" /> Full Map Mode
          </button>
        </div>
      </div>

      {/* FILTER & LAYER TOGGLES BAR */}
      <div className="bg-white rounded-3xl p-5 mb-6 shadow-sm border border-slate-200 space-y-4">
        
        {/* Layer Show/Hide Toggle Chips */}
        <div>
          <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-600" /> 레이어 표시 / 숨기기 (Filter Layers Toggle):
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(FACILITY_LABEL_MAP).map((type) => {
              const on = layerToggles[type] !== false
              const color = FACILITY_COLOR_MAP[type]
              const label = FACILITY_LABEL_MAP[type]
              const count = allDestinations.filter((d) => d.type === type).length

              return (
                <button
                  key={type}
                  onClick={() => toggleLayer(type)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    on
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                      : "bg-slate-100 text-slate-400 border-slate-200 line-through opacity-70 hover:opacity-100"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ background: on ? color : "#ccc" }}
                  />
                  <span className="flex items-center gap-1">
                    {renderFacilityIcon(type, "w-3.5 h-3.5")}
                    {label}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${on ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Search Bar & Controls */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center pt-2 border-t border-slate-100">
          <div className="relative flex-1 flex items-center bg-slate-50 rounded-2xl px-4 py-2.5 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <Search className="w-4 h-4 text-slate-400 mr-2.5 flex-shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="장소명, 관광지, 구/동, 주소 검색..."
              className="border-none outline-none w-full text-xs md:text-sm text-slate-800 bg-transparent font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="bg-slate-200 hover:bg-slate-300 border-none rounded-full p-1 cursor-pointer text-slate-600 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="relative flex items-center bg-white border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent border-none outline-none cursor-pointer font-bold text-xs text-slate-800 pr-1"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="accessibility">Sort: Accessibility Score</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="distance">Sort: Nearest</option>
            </select>
          </div>
        </div>

      </div>

      {/* LOADING STATE */}
      {loadingData ? (
        <div className="space-y-6 py-4 animate-fadeInUp">
          <div className="flex flex-col items-center justify-center py-16 bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs text-center">
            <div className="relative mb-4">
              <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
              <Sparkles className="w-5 h-5 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900 mb-1">
              Loading Barrier-Free Destinations...
            </h3>
            <p className="text-xs text-slate-500 font-medium max-w-sm">
              Analyzing 100% verified wheelchair ramps, elevators, and accessible facilities across Busan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl overflow-hidden shadow-2xs border border-slate-200/80 p-4 space-y-3 animate-pulse"
              >
                <div className="h-36 bg-slate-200 rounded-2xl w-full" />
                <div className="h-4 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
                <div className="flex gap-2 pt-2">
                  <div className="h-6 bg-slate-100 rounded-xl w-20" />
                  <div className="h-6 bg-slate-100 rounded-xl w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* MODE 1: GRID VIEW */}
          {viewMode === "grid" && (
            <div className="space-y-6 animate-fadeInUp">
              
              {/* Active Items Counter */}
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-2">
                <span>총 <strong className="text-blue-600">{filteredDestinations.length}개</strong>의 장소가 표시되고 있습니다.</span>
              </div>

          {/* Grid Layout Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredDestinations.slice(0, 120).map((dest) => {
              const inBucket = isInBucketList(dest.id)
              const accessibilityItems = dest.hasAccessibility ? dest.accessibilityRaw.split(/,\s*/).filter(Boolean) : []

              return (
                <div
                  key={dest.id}
                  onClick={() => setDrawerDestination(dest)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 cursor-pointer custom-card-hover flex flex-col justify-between transition-all group"
                >
                  {/* ICON STYLED ILLUSTRATION OR TOURIST PHOTO HEADER */}
                  <div className="relative h-[160px] bg-slate-100 overflow-hidden">
                    <FacilityThumbnail dest={dest} />
                    
                    <button
                      onClick={(e) => handleToggleBucketListClick(dest, e)}
                      className={`absolute top-3 right-3 border-none rounded-full w-8 h-8 flex items-center justify-center cursor-pointer shadow-md transition-all z-20 ${
                        inBucket ? "bg-rose-500 text-white" : "bg-white/90 hover:bg-white text-slate-600"
                      }`}
                    >
                      <FolderHeart className="w-4 h-4" />
                    </button>

                    <span
                      className="absolute top-3 left-3 text-white text-[10px] font-bold py-1 px-2.5 rounded-full backdrop-blur-xs flex items-center gap-1.5 shadow-sm z-20"
                      style={{ background: FACILITY_COLOR_MAP[dest.type] || "#333" }}
                    >
                      {renderFacilityIcon(dest.type, "w-3.5 h-3.5")}
                      <span>{dest.category}</span>
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 mb-1 leading-tight truncate">
                        {dest.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate mb-2">{dest.address}</p>

                      {/* ACCESSIBILITY STATUS: GREEN (DIRECT) vs YELLOW (NEARBY) vs RED (NOT AVAILABLE) */}
                      {dest.hasAccessibility ? (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {accessibilityItems.map((feat, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100"
                            >
                              <Accessibility className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[170px]">{feat}</span>
                            </span>
                          ))}
                        </div>
                      ) : dest.nearbyFacilities && dest.nearbyFacilities.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {dest.nearbyFacilities.map((nf, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/90"
                            >
                              {renderFacilityIcon(nf.type, "w-3 h-3 text-amber-600 shrink-0")}
                              <span className="truncate max-w-[170px]">{nf.text}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-100 mt-1">
                          <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Not Available</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" /> {dest.district}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setDrawerDestination(dest)
                        }}
                        className="bg-transparent border-none text-xs text-blue-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

        </div>
      )}

      {/* MODE 2: FULL MAP VIEW */}
      {viewMode === "map" && (
        <div className="relative w-full h-[calc(100vh-140px)] rounded-3xl overflow-hidden shadow-inner border border-slate-200 animate-fadeInUp">
          
          <MapContainer
            center={selectedDestination?.coords || [35.16, 129.16]}
            zoom={13}
            className="w-full h-full z-0"
            preferCanvas
          >
            <MapAutoFly center={selectedDestination?.coords} zoom={13} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Render Plotted Items */}
            {filteredDestinations.slice(0, 500).map((dest) => {
              const popupAccItems = dest.hasAccessibility ? dest.accessibilityRaw.split(/,\s*/).filter(Boolean) : []

              if (dest.type === "attractions") {
                return (
                  <Marker
                    key={dest.id}
                    position={dest.coords}
                    icon={createImageMarkerIcon(dest.image, dest.rating, dest.id === selectedDestination?.id)}
                    eventHandlers={{
                      click: () => setSelectedDestinationId(dest.id)
                    }}
                  >
                    <Popup sticky>
                      <div className="p-1 min-w-[220px] max-w-[260px]">
                        <div className="font-extrabold text-sm text-slate-900 mb-1 flex items-center gap-1.5">
                          <Landmark className="w-3.5 h-3.5 text-[#e61e50]" /> {dest.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mb-2">{dest.address}</div>

                        {dest.hasAccessibility ? (
                          <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto mb-2.5">
                            {popupAccItems.map((feat, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                <Accessibility className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span>{feat}</span>
                              </span>
                            ))}
                          </div>
                        ) : dest.nearbyFacilities && dest.nearbyFacilities.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto mb-2.5">
                            {dest.nearbyFacilities.map((nf, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200"
                              >
                                {renderFacilityIcon(nf.type, "w-3 h-3 text-amber-600 shrink-0")}
                                <span>{nf.text}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[10px] text-rose-600 font-bold bg-rose-50 p-1.5 rounded-lg border border-rose-200 mb-2 flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>Not Available</span>
                          </div>
                        )}

                        <button
                          onClick={() => setDrawerDestination(dest)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg py-1.5 px-2 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                )
              }

              // Render Infrastructure Icon Markers matching layer toggle color & icon
              return (
                <Marker
                  key={dest.id}
                  position={dest.coords}
                  icon={createFacilityMarkerIcon(dest.type, dest.id === selectedDestination?.id)}
                  eventHandlers={{
                    click: () => setSelectedDestinationId(dest.id)
                  }}
                >
                  <Popup sticky>
                    <div className="p-1 min-w-[200px]">
                      <div className="font-extrabold text-sm text-slate-900 mb-1 flex items-center gap-1.5">
                        {renderFacilityIcon(dest.type, "w-4 h-4")}
                        <span>{dest.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mb-2">
                        {FACILITY_LABEL_MAP[dest.type]} · {dest.district}
                      </div>

                      <button
                        onClick={() => setDrawerDestination(dest)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg py-1.5 px-2 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )
            })}

          </MapContainer>

          {/* FLOATING MAP CONTROL CARD (Top-Left) */}
          <div className="absolute top-4 left-4 z-[1000] w-[calc(100%-32px)] sm:w-[360px] bg-white/95 backdrop-blur-md p-4 rounded-3xl border border-slate-200/90 shadow-xl flex flex-col gap-3">
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600" /> Plotted: {filteredDestinations.length} Locations
              </span>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                Real Busan Data
              </span>
            </div>

            {/* Quick Layer Filter Buttons inside Map Floating Card */}
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(FACILITY_LABEL_MAP).map((type) => {
                const on = layerToggles[type] !== false
                return (
                  <button
                    key={type}
                    onClick={() => toggleLayer(type)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                      on
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-100 text-slate-400 border-slate-200 line-through opacity-70"
                    }`}
                  >
                    {renderFacilityIcon(type, "w-3 h-3")}
                    <span>{FACILITY_LABEL_MAP[type]}</span>
                  </button>
                )
              })}
            </div>

          </div>

          {/* Floating Re-center Button */}
          <button
            onClick={() => setSelectedDestinationId(selectedDestination?.id)}
            className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-slate-800 border border-slate-200 rounded-2xl p-3 shadow-lg z-[1000] cursor-pointer flex items-center gap-2 font-bold text-xs transition-colors backdrop-blur-md"
          >
            <Compass className="w-4 h-4 text-blue-600" /> Recenter Map
          </button>
        </div>
      )}
        </>
      )}

      {/* ITEM DETAILS LARGE CENTERED MODAL PORTAL (MOUNTED TO DOCUMENT.BODY FOR VIEWPORT-FIXED CENTERING) */}
      {drawerDestination && createPortal(
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6 md:p-8 overflow-hidden">
          {/* Solid Dark Overlay Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 cursor-pointer transition-opacity"
            onClick={() => setDrawerDestination(null)}
          />

          {/* Fixed Centered Large Modal Container */}
          <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 z-[100000] flex flex-col max-h-[90vh] my-auto animate-scaleUp">
            
            {/* Modal Cover Image / Icon Banner */}
            <div className="relative h-56 sm:h-64 bg-slate-100 w-full overflow-hidden shrink-0">
              <FacilityThumbnail dest={drawerDestination} />

              {/* Close Button */}
              <button
                onClick={() => setDrawerDestination(null)}
                className="absolute top-4 right-4 bg-slate-900/80 hover:bg-slate-900 text-white border-none rounded-full p-2.5 cursor-pointer transition-colors z-30 shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Bucket List Heart Button */}
              <button
                onClick={() => handleToggleBucketListClick(drawerDestination)}
                className={`absolute top-4 right-16 border-none rounded-full w-10 h-10 flex items-center justify-center cursor-pointer shadow-lg transition-all z-30 ${
                  isInBucketList(drawerDestination.id) ? "bg-rose-500 text-white" : "bg-white/95 hover:bg-white text-slate-700"
                }`}
              >
                <FolderHeart className="w-5 h-5" />
              </button>

              {/* Category Pill Tag */}
              <span
                className="absolute bottom-4 left-6 text-white text-xs md:text-sm font-extrabold py-2 px-4 rounded-full flex items-center gap-2 shadow-lg z-30"
                style={{ background: FACILITY_COLOR_MAP[drawerDestination.type] || "#333" }}
              >
                {renderFacilityIcon(drawerDestination.type, "w-4 h-4")}
                <span>{drawerDestination.category}</span>
              </span>
            </div>

            {/* Modal Body Content */}
            <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
              
              {/* Title & Address Header */}
              <div>
                <h2 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-1.5 leading-tight font-display">
                  {drawerDestination.title}
                </h2>
                <p className="text-xs md:text-sm text-slate-500 flex items-center gap-1.5 font-medium">
                  <MapPin className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>{drawerDestination.address}</span>
                </p>
              </div>

              {/* Accessibility Audit Box */}
              <div>
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                  <Accessibility className="w-4 h-4 text-blue-600" />
                  <span>Accessibility Audit & Infrastructure:</span>
                </h4>
                {drawerDestination.hasAccessibility ? (
                  <div className="flex flex-wrap gap-2">
                    {drawerDestination.accessibilityRaw.split(/,\s*/).filter(Boolean).map((feat, idx) => (
                      <div
                        key={idx}
                        className="bg-emerald-50 border border-emerald-200/80 text-emerald-900 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-2xs"
                      >
                        <Accessibility className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                ) : drawerDestination.nearbyFacilities && drawerDestination.nearbyFacilities.length > 0 ? (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200/90 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>직접 편의시설 정보는 없으나, 인근 무장애 인프라가 확인되었습니다:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {drawerDestination.nearbyFacilities.map((nf, idx) => (
                        <div
                          key={idx}
                          className="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-2xs"
                        >
                          {renderFacilityIcon(nf.type, "w-4 h-4 text-amber-600 shrink-0")}
                          <span>{nf.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>장애인 편의시설 및 인근 인프라 정보 없음 / Not Available</span>
                  </div>
                )}
              </div>

              {/* FULL WIDTH INTERACTIVE MINI MAP */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MapIconLucide className="w-4 h-4 text-blue-600" /> Location & Nearby Facilities Map:
                  </span>
                  <span className="text-[10px] text-blue-700 font-bold bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                    {drawerDestination.nearbyPlottedFacilities?.length || 0} Nearby Infrastructure Plotted
                  </span>
                </h4>

                <div className="relative h-72 sm:h-80 md:h-96 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm z-0">
                  <MapContainer
                    center={drawerDestination.coords}
                    zoom={14}
                    className="w-full h-full z-0"
                    scrollWheelZoom={false}
                    preferCanvas
                  >
                    <MapAutoFly center={drawerDestination.coords} zoom={14} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Main Destination Marker */}
                    {drawerDestination.type === "attractions" ? (
                      <Marker
                        position={drawerDestination.coords}
                        icon={createImageMarkerIcon(drawerDestination.image, drawerDestination.rating, true)}
                      >
                        <Popup sticky>
                          <div className="font-extrabold text-xs text-slate-900 p-1">
                            {drawerDestination.title}
                          </div>
                        </Popup>
                      </Marker>
                    ) : (
                      <Marker
                        position={drawerDestination.coords}
                        icon={createFacilityMarkerIcon(drawerDestination.type, true)}
                      >
                        <Popup sticky>
                          <div className="font-extrabold text-xs text-slate-900 p-1">
                            {drawerDestination.title}
                          </div>
                        </Popup>
                      </Marker>
                    )}

                    {/* Plotted Nearby Facility Markers */}
                    {drawerDestination.nearbyPlottedFacilities?.slice(0, 35).map((fac) => (
                      <Marker
                        key={fac.id}
                        position={fac.coords}
                        icon={createFacilityMarkerIcon(fac.type, false)}
                      >
                        <Popup sticky>
                          <div className="p-1">
                            <div className="font-bold text-xs text-slate-900 flex items-center gap-1">
                              {renderFacilityIcon(fac.type, "w-3 h-3")}
                              <span>{fac.name || fac.label}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {fac.label} · {fac.distMeters}m away
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-1.5">
                  About Location:
                </h4>
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-medium">
                  {drawerDestination.description}
                </p>
              </div>

            </div>

            {/* Modal Footer Action Bar */}
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center gap-3 shrink-0">
              <button
                onClick={() => handleToggleBucketListClick(drawerDestination)}
                className={`flex-1 font-extrabold border-none rounded-2xl py-3.5 text-xs md:text-sm cursor-pointer transition-all flex items-center justify-center gap-2 shadow-sm ${
                  isInBucketList(drawerDestination.id)
                    ? "bg-rose-500 text-white hover:bg-rose-600"
                    : "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80"
                }`}
              >
                <FolderHeart className="w-4.5 h-4.5" />
                <span>{isInBucketList(drawerDestination.id) ? "In Bucket List (Remove)" : "Add to Bucket List"}</span>
              </button>

              <button
                onClick={() => setDrawerDestination(null)}
                className="px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-700 font-extrabold text-xs md:text-sm border border-slate-200 rounded-2xl cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  )
}
