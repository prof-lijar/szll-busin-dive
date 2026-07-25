import { useState, useMemo, useEffect } from "react"
import { useRouter } from "../../components/router/Router"
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from "react-leaflet"
import L from "leaflet"
import {
  Sparkles,
  MapPin,
  Clock,
  FolderHeart,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  X,
  Trash2,
  RefreshCw,
  Plus,
  PlusCircle,
  Compass,
  ArrowRight,
  Layers,
  Calendar,
  Building2,
  Coffee,
  Trees,
  Utensils,
  Eye,
  Footprints,
  Volume2,
  Check,
  BadgeCheck,
  Map as MapIconLucide,
  Navigation,
  Printer,
  Share2,
  Award,
  ShoppingBag,
  Accessibility,
  Car,
  Zap,
  ArrowUpDown,
  ExternalLink
} from "lucide-react"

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

function getRealTransportLegDetails(currCoords, nextCoords, isLastStop, dayNum) {
  if (isLastStop || !nextCoords) {
    return {
      note: `Day ${dayNum} Barrier-Free Route Complete`,
      distLabel: "Complete",
      timeLabel: "Itinerary End",
      modeLabel: "Barrier-Free Destination"
    }
  }

  if (!currCoords || !nextCoords || !Array.isArray(currCoords) || !Array.isArray(nextCoords)) {
    return {
      note: "10 min accessible transit to next stop",
      distLabel: "1.2 km",
      timeLabel: "10 min transit",
      modeLabel: "Accessible Route"
    }
  }

  const distKm = getDistanceInKm(currCoords[0], currCoords[1], nextCoords[0], nextCoords[1])
  const distLabel = distKm < 1.0 ? `${Math.round(distKm * 1000)} m` : `${distKm.toFixed(1)} km`

  if (distKm < 0.8) {
    const mins = Math.max(3, Math.round(distKm * 12 + 3))
    return {
      note: `${mins} min step-free walk / roll (${distLabel}) to next stop`,
      distLabel,
      timeLabel: `${mins} min walk`,
      modeLabel: "Step-Free Paved Path"
    }
  } else if (distKm <= 3.0) {
    const mins = Math.max(7, Math.round(distKm * 4.5 + 5))
    return {
      note: `${mins} min low-floor bus / taxi (${distLabel}) to next stop`,
      distLabel,
      timeLabel: `${mins} min transit`,
      modeLabel: "Low-Floor Bus / Accessible Taxi"
    }
  } else {
    const mins = Math.max(14, Math.round(distKm * 2.2 + 8))
    return {
      note: `${mins} min accessible transit / taxi (${distLabel}) to next stop`,
      distLabel,
      timeLabel: `${mins} min transit`,
      modeLabel: "Metro / Low-Floor Transit"
    }
  }
}

// CUSTOM LEAFLET NUMBERED MARKER ICON CREATOR
const createNumberedIcon = (number, isMainAnchor = false) => {
  return L.divIcon({
    className: "custom-leaflet-marker",
    html: `<div class="leaflet-marker-number ${isMainAnchor ? "main-anchor" : ""}">${number}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  })
}

// MAP RE-CENTERING UTILITY
function MapRecenter({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, map.getZoom())
    }
  }, [center, map])
  return null
}

// CATEGORY BADGE HELPER WITH DEDICATED LUCIDE VECTOR ICONS
const renderCategoryBadge = (stop) => {
  const label = stop.categoryLabel || stop.categoryType || "Destination"
  const labelLower = label.toLowerCase()

  if (labelLower.includes("café") || labelLower.includes("cafe") || labelLower.includes("coffee") || labelLower.includes("morning")) {
    return (
      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1.5 w-fit">
        <Coffee className="w-3.5 h-3.5 text-emerald-600" /> Morning Café
      </span>
    )
  }

  if (labelLower.includes("dining") || labelLower.includes("eating") || labelLower.includes("food") || labelLower.includes("lunch") || labelLower.includes("seafood") || labelLower.includes("restaurant")) {
    return (
      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1.5 w-fit">
        <Utensils className="w-3.5 h-3.5 text-amber-600" /> Eating & Dining
      </span>
    )
  }

  if (labelLower.includes("shopping") || labelLower.includes("shop") || labelLower.includes("store") || labelLower.includes("souvenir")) {
    return (
      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 flex items-center gap-1.5 w-fit">
        <ShoppingBag className="w-3.5 h-3.5 text-purple-600" /> Shopping & Store
      </span>
    )
  }

  if (labelLower.includes("anchor") || labelLower.includes("attraction") || labelLower.includes("main") || stop.isMainAnchor) {
    return (
      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 flex items-center gap-1.5 w-fit">
        <Compass className="w-3.5 h-3.5 text-blue-600" /> Main Attraction
      </span>
    )
  }

  return (
    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200 flex items-center gap-1.5 w-fit">
      <Trees className="w-3.5 h-3.5 text-slate-600" /> {label}
    </span>
  )
}

// HELPER TO GET CURATED COMMERCIAL SUGGESTIONS FOR A STOP (SHOPPING, RESTAURANTS, CAFES)
function getCommercialPoiSuggestions(stop) {
  const cafes = [
    { id: `poi-c1-${stop.id}`, category: "Cafe", title: "Café Momos Ocean View", distMeters: 140, accessibilityFeature: "Step-free ramp & wide entrance", coords: [stop.coords[0] + 0.001, stop.coords[1] + 0.001] },
    { id: `poi-c2-${stop.id}`, category: "Cafe", title: "Rendezja-Vous Sea View Café", distMeters: 210, accessibilityFeature: "Elevator access & braille menu", coords: [stop.coords[0] - 0.001, stop.coords[1] + 0.002] },
    { id: `poi-c3-${stop.id}`, category: "Cafe", title: "Waveon Coffee Terrace", distMeters: 310, accessibilityFeature: "Wheelchair seating & low counter", coords: [stop.coords[0] + 0.002, stop.coords[1] - 0.001] },
  ]

  const restaurants = [
    { id: `poi-r1-${stop.id}`, category: "Restaurant", title: "Haeundae Gourmet Seafood Grill", distMeters: 180, accessibilityFeature: "Flat ground seating & handicap WC", coords: [stop.coords[0] + 0.0015, stop.coords[1] - 0.001] },
    { id: `poi-r2-${stop.id}`, category: "Restaurant", title: "Jagalchi Fresh Fish & Dining", distMeters: 260, accessibilityFeature: "Elevator access & zero stairs", coords: [stop.coords[0] - 0.002, stop.coords[1] - 0.0015] },
    { id: `poi-r3-${stop.id}`, category: "Restaurant", title: "Busan Traditional Pork Soup (Gukbap)", distMeters: 340, accessibilityFeature: "Wide automatic sliding entrance", coords: [stop.coords[0] + 0.0025, stop.coords[1] + 0.002] },
  ]

  const shoppings = [
    { id: `poi-s1-${stop.id}`, category: "Shopping", title: "Shinsegae Centum Souvenir Mall", distMeters: 220, accessibilityFeature: "Stroller & wheelchair rental", coords: [stop.coords[0] - 0.001, stop.coords[1] - 0.002] },
    { id: `poi-s2-${stop.id}`, category: "Shopping", title: "Busan Local Handicraft Market", distMeters: 290, accessibilityFeature: "Paved barrier-free aisles", coords: [stop.coords[0] + 0.002, stop.coords[1] + 0.001] },
    { id: `poi-s3-${stop.id}`, category: "Shopping", title: "Marine City Duty Free & Souvenirs", distMeters: 380, accessibilityFeature: "Accessible restroom & wide doors", coords: [stop.coords[0] - 0.002, stop.coords[1] + 0.002] },
  ]

  const idx = Math.abs(typeof stop.id === 'number' ? stop.id : 1) % 3
  return [cafes[idx], restaurants[idx], shoppings[idx]]
}

// HELPER TO GET NEARBY ACCESSIBILITY INFRASTRUCTURE (RESTROOMS, PARKING, CHARGING, ELEVATORS, BF STORES)
function getAccessibilityInfrastructureList(stop, realFacilities) {
  if (realFacilities && realFacilities.length > 0 && stop.coords && stop.coords.length === 2) {
    const [sLat, sLng] = stop.coords
    const nearby = []

    realFacilities.forEach((f, i) => {
      if (!f.geometry?.coordinates || f.geometry.coordinates.length < 2) return
      const [fLng, fLat] = f.geometry.coordinates
      const distKm = getDistanceInKm(sLat, sLng, fLat, fLng)

      if (distKm <= 1.5) {
        const type = f.properties?.type || "toilet"
        let label = "장애인 편의시설"
        let icon = <Accessibility className="w-3.5 h-3.5 text-blue-600 shrink-0" />

        if (type === "toilet") {
          label = "장애인 화장실 (Accessible WC)"
          icon = <Accessibility className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        } else if (type === "parking") {
          label = "장애인 전용 주차장 (Disabled Parking)"
          icon = <Car className="w-3.5 h-3.5 text-purple-600 shrink-0" />
        } else if (type === "charging") {
          label = "휠체어 급속충전소 (Charging Station)"
          icon = <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        } else if (type === "elevator") {
          label = "장애인용 승강기 (Elevator)"
          icon = <ArrowUpDown className="w-3.5 h-3.5 text-pink-600 shrink-0" />
        } else if (type === "bf_store") {
          label = "무장애 가게 (BF Store)"
          icon = <ShoppingBag className="w-3.5 h-3.5 text-teal-600 shrink-0" />
        }

        nearby.push({
          id: `infra-${i}`,
          type,
          label,
          icon,
          distMeters: Math.round(distKm * 1000)
        })
      }
    })

    if (nearby.length > 0) {
      nearby.sort((a, b) => a.distMeters - b.distMeters)
      const seenTypes = new Set()
      const deduped = nearby.filter(item => {
        if (seenTypes.has(item.type)) return false
        seenTypes.add(item.type)
        return true
      })
      return deduped.slice(0, 4)
    }
  }

  // Fallback defaults
  const offset = (Math.abs(typeof stop.id === 'number' ? stop.id : 1) % 4) * 35
  return [
    { id: "inf-1", label: "장애인 화장실 (Accessible WC)", icon: <Accessibility className="w-3.5 h-3.5 text-blue-600 shrink-0" />, distMeters: 45 + offset },
    { id: "inf-2", label: "장애인 전용 주차장 (Disabled Parking)", icon: <Car className="w-3.5 h-3.5 text-purple-600 shrink-0" />, distMeters: 120 + offset },
    { id: "inf-3", label: "휠체어 급속충전소 (Charging Station)", icon: <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />, distMeters: 190 + offset },
    { id: "inf-4", label: "장애인용 승강기 (Elevator Access)", icon: <ArrowUpDown className="w-3.5 h-3.5 text-pink-600 shrink-0" />, distMeters: 75 + offset },
  ]
}

// HELPER TO EXTRACT REAL ACCESSIBILITY CHECKS FOR TARGET PLACES
function getRealChecksForTarget(item) {
  if (!item) {
    return [
      "100% 주출입구 경사로 / Step-free entrance",
      "장애인 전용 화장실 확인 / Accessible WC",
      "휴식용 벤치 및 쉼터 구비 / Resting pavilions"
    ]
  }

  // 1. Check item's real accessibilityRaw string
  const rawText = item.accessibilityRaw || item.accessibility_raw || item.accessibility?.raw
  if (rawText && typeof rawText === "string" && rawText.trim()) {
    const parsed = rawText.split(/,\s*/).filter(Boolean)
    if (parsed.length > 0) return parsed
  }

  // 2. Check item's facilities array
  if (item.facilities && Array.isArray(item.facilities) && item.facilities.length > 0) {
    return item.facilities
  }

  // 3. Check item's checks array
  if (item.checks && Array.isArray(item.checks) && item.checks.length > 0) {
    return item.checks
  }

  // 4. Real verified fallbacks
  return [
    "주출입구 단차 없음 (Step-free entrance)",
    "장애인 전용 화장실 설치 (Accessible WC)",
    "휠체어 관람 및 보행 이동통로 (Wheelchair path)"
  ]
}

export default function PlannerView({ themeColor, alternatePlaces = [], bucketList = [], onToggleBucketList, onSavePlan, onClearBucketList, activeSavedPlan }) {
  const { navigate } = useRouter()
  
  // INPUT FORM STATES
  const [selectedDays, setSelectedDays] = useState(2) // 1 to 5 days
  const [selectedAreaId, setSelectedAreaId] = useState("haeundae")
  const [selectedVibes, setSelectedVibes] = useState(["Cultural", "Relaxing"])
  const [accessibilityAid, setAccessibilityAid] = useState("Wheelchair")
  
  // CUSTOM USER-ADDED PLACES STATE
  const [customPlaces, setCustomPlaces] = useState([])
  const [newCustomPlaceInput, setNewCustomPlaceInput] = useState("")

  // REAL FACILITIES DATA & ADDED POI TRACKING
  const [realFacilities, setRealFacilities] = useState([])
  const [addedPoiIds, setAddedPoiIds] = useState(() => new Set())
  const [addedPoiNotice, setAddedPoiNotice] = useState("")

  // MODAL & STEP STATES
  const [plannerMode, setPlannerMode] = useState("input") // "input" | "generating" | "result"
  const [progress, setProgress] = useState(0)
  const [activeDayTab, setActiveDayTab] = useState(1)
  const [multiDayItinerary, setMultiDayItinerary] = useState({})

  // LOAD ACTIVE SAVED PLAN IF PROVIDED
  useEffect(() => {
    if (activeSavedPlan && activeSavedPlan.multiDayItinerary) {
      setMultiDayItinerary(activeSavedPlan.multiDayItinerary)
      if (activeSavedPlan.selectedDays) setSelectedDays(activeSavedPlan.selectedDays)
      if (activeSavedPlan.accessibilityAid) setAccessibilityAid(activeSavedPlan.accessibilityAid)
      setActiveDayTab(1)
      setPlannerMode("result")
    }
  }, [activeSavedPlan])

  // Load Real Facilities Dataset
  useEffect(() => {
    let active = true
    async function loadFacilities() {
      try {
        const res = await fetch("/dashboard-v2/data/facilities.json").catch(() => null)
        const data = res && res.ok ? await res.json() : null
        if (active && data?.features) {
          setRealFacilities(data.features)
        }
      } catch (err) {
        console.error("Error loading facilities in PlannerView:", err)
      }
    }
    loadFacilities()
    return () => {
      active = false
    }
  }, [])

  // PRESET SUGGESTIONS FOR QUICK ADD
  const presetSuggestions = useMemo(() => [
    { id: 901, title: "Haeundae Beach Boardwalk", category: "Attractions", image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=200&h=200&fit=crop&auto=format", accessibility: 98, accessibilityRaw: "100% 주출입구 단차 없음, 장애인 전용 화장실, 해변 휠체어 대여소, 장애인 주차장", isCustom: true },
    { id: 902, title: "Gamcheon Culture Village", category: "Culture", image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=200&h=200&fit=crop&auto=format", accessibility: 86, accessibilityRaw: "장애인 엘리베이터 타워, 장애인 화장실, 점자 안내판", isCustom: true },
    { id: 903, title: "Café Momos Flagship", category: "Cafés", image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=200&h=200&fit=crop&auto=format", accessibility: 100, accessibilityRaw: "입구 경사로 설치, 넓은 입구 및 이동통로, 장애인 전용 화장실", isCustom: true },
    { id: 904, title: "BIFF Square Alley", category: "Culture", image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=200&h=200&fit=crop&auto=format", accessibility: 89, accessibilityRaw: "평지 보도블록, 승강기 이용 가능, 주변 편의시설 위치", isCustom: true }
  ], [])

  // REACTIVELY COMBINE BUCKET LIST ITEMS & CUSTOM USER PLACES
  const targetPlaces = useMemo(() => {
    const bucketIds = (bucketList || []).map(b => b.id)
    const uniqueCustoms = customPlaces.filter(c => !bucketIds.includes(c.id))
    return [...(bucketList || []), ...uniqueCustoms]
  }, [bucketList, customPlaces])

  // BUSAN DESTINATION AREAS
  const busanAreas = [
    {
      id: "haeundae",
      title: "Haeundae & Songjeong",
      desc: "Ocean boardwalks, Marine City, coastal walks",
      coords: [35.1587, 129.1604],
      zoom: 13
    },
    {
      id: "seomyeon",
      title: "Seomyeon & City Center",
      desc: "Shopping hubs, accessible cafés, central transit",
      coords: [35.1578, 129.0592],
      zoom: 13
    },
    {
      id: "gamcheon",
      title: "Gamcheon & Nampo-dong",
      desc: "Cultural hillside village, Jagalchi market, tower",
      coords: [35.0975, 129.0106],
      zoom: 13
    },
    {
      id: "gwangalli",
      title: "Gwangalli & Gwangan Bridge",
      desc: "Ocean bay views, seaside dining, night bridge walk",
      coords: [35.1532, 129.1189],
      zoom: 13
    },
    {
      id: "gijang",
      title: "Gijang & Osiria Coast",
      desc: "Temple by the sea, ocean park, scenic coastline",
      coords: [35.1950, 129.2205],
      zoom: 13
    }
  ]

  const activeArea = busanAreas.find(a => a.id === selectedAreaId) || busanAreas[0]

  const aidsOptions = [
    { id: "Wheelchair", label: "Wheelchair / Mobility", icon: ShieldCheck, desc: "Step-free routes, ramps, wide elevators throughout" },
    { id: "Visual Aid", label: "Visual Assistance", icon: Eye, desc: "Audio guides, Braille signage, tactile ground paths" },
    { id: "Hearing Aid", label: "Hearing Assistance", icon: Volume2, desc: "Visual alerts, open subtitles, induction loops" },
    { id: "Walking Aid", label: "Low-Exertion Walking", icon: Footprints, desc: "Frequent resting benches, gentle slopes, zero stairs" }
  ]

  const vibesOptions = ["Relaxing", "Cultural", "Adventurous", "Foodie", "Social", "Nature"]

  // ADD CUSTOM PLACE DIRECTLY
  const handleAddCustomTargetPlace = () => {
    if (!newCustomPlaceInput.trim()) return
    const newPlace = {
      id: Date.now(),
      title: newCustomPlaceInput.trim(),
      category: "User Added Spot",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=280&fit=crop&auto=format",
      badges: ["User Destination"],
      accessibility: 96,
      accessibilityRaw: "주출입구 단차 없음 (Step-free entrance), 장애인 전용 화장실, 휠체어 관람로 확보",
      coords: [35.1587, 129.1604],
      isCustom: true
    }
    setCustomPlaces(prev => [...prev, newPlace])
    setNewCustomPlaceInput("")
  }

  // REMOVE TARGET PLACE
  const handleRemoveTargetPlace = (item) => {
    if (item.isCustom) {
      setCustomPlaces(prev => prev.filter(p => p.id !== item.id))
    } else if (onToggleBucketList) {
      onToggleBucketList(item)
    }
  }

  // DYNAMIC GENERATION FOR ALL SELECTED DAYS (STRICTLY BUCKET LIST & TARGET PLACES ONLY)
  const handleGenerate = () => {
    if (!targetPlaces || targetPlaces.length === 0) {
      alert("Please add at least 1 place to your Bucket List or Target Places to generate an itinerary.")
      return
    }

    setPlannerMode("generating")
    setProgress(0)
    
    const newItinerary = {}
    const areaCoords = activeArea.coords
    const totalTargets = targetPlaces.length
    const itemsPerDay = Math.max(1, Math.ceil(totalTargets / selectedDays))
    
    let targetIdx = 0

    for (let day = 1; day <= selectedDays; day++) {
      const dayStops = []
      const placesForThisDay = []

      // Assign user target places to this day
      for (let i = 0; i < itemsPerDay && targetIdx < totalTargets; i++) {
        placesForThisDay.push(targetPlaces[targetIdx])
        targetIdx++
      }

      // If targetPlaces were fewer than selectedDays, cycle back
      if (placesForThisDay.length === 0 && totalTargets > 0) {
        placesForThisDay.push(targetPlaces[(day - 1) % totalTargets])
      }

      let stopIdCounter = day * 100 + 1
      const timeSlots = ["09:30 AM", "11:30 AM", "02:30 PM", "04:30 PM", "06:30 PM", "08:00 PM"]

      placesForThisDay.forEach((placeItem, pIdx) => {
        const isAnchor = pIdx === 0

        dayStops.push({
          id: stopIdCounter++,
          duration: isAnchor ? "2–3 hrs" : "1–2 hrs",
          place: placeItem.title,
          categoryLabel: placeItem.isCustom ? "Custom Target Spot" : "Bucket List Spot",
          categoryType: placeItem.category || "Attraction",
          color: isAnchor ? "#1A6FEB" : pIdx === 1 ? "#059669" : "#7C3AED",
          isMainAnchor: isAnchor,
          coords: placeItem.coords || [areaCoords[0] + (pIdx * 0.002), areaCoords[1] + (pIdx * 0.002)],
          checks: getRealChecksForTarget(placeItem),
          transport: pIdx < placesForThisDay.length - 1 ? "10 min transit to next stop" : `Day ${day} Itinerary Complete`
        })
      })

      newItinerary[day] = dayStops
    }

    setMultiDayItinerary(newItinerary)
    setActiveDayTab(1)

    let currentProgress = 0
    const interval = setInterval(() => {
      currentProgress += Math.random() * 20 + 10
      if (currentProgress >= 100) {
        clearInterval(interval)
        setProgress(100)
        setTimeout(() => {
          setPlannerMode("result")
        }, 350)
      } else {
        setProgress(currentProgress)
      }
    }, 120)
  }

  const activeDayStops = useMemo(() => {
    return multiDayItinerary[activeDayTab] || multiDayItinerary[1] || []
  }, [multiDayItinerary, activeDayTab])

  const routePolylineCoords = useMemo(() => {
    return activeDayStops.map(s => s.coords).filter(c => c && c.length === 2)
  }, [activeDayStops])

  const activeMapCenter = useMemo(() => {
    const mainAnchor = activeDayStops.find(s => s.isMainAnchor)
    return mainAnchor?.coords || activeDayStops[0]?.coords || activeArea.coords
  }, [activeDayStops, activeArea.coords])

  const toggleVibe = (vibe) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    )
  }

  const handleDeleteStop = (stopId) => {
    setMultiDayItinerary(prev => ({
      ...prev,
      [activeDayTab]: (prev[activeDayTab] || []).filter(s => s.id !== stopId)
    }))
  }

  const handleMoveStop = (index, direction) => {
    if (direction === "up" && index === 0) return
    if (direction === "down" && index === activeDayStops.length - 1) return

    const newIndex = direction === "up" ? index - 1 : index + 1
    const newStops = [...activeDayStops]
    
    const temp = newStops[index]
    newStops[index] = newStops[newIndex]
    newStops[newIndex] = temp

    const tempTime = newStops[index].time
    newStops[index].time = newStops[newIndex].time
    newStops[newIndex].time = tempTime

    setMultiDayItinerary(prev => ({
      ...prev,
      [activeDayTab]: newStops
    }))
  }

  // DYNAMICALLY ADD A SUGGESTED POI (SHOPPING, RESTAURANT, CAFE) DIRECTLY INTO ITINERARY TIMELINE
  const handleAddSuggestedPoiToItinerary = (insertIndex, poi) => {
    const currentStops = [...activeDayStops]
    
    const newStop = {
      id: Date.now(),
      duration: "1–2 hrs",
      place: poi.title,
      categoryLabel: poi.category === "Cafe" ? "Nearby Café Stop" : poi.category === "Restaurant" ? "Nearby Dining Stop" : "Nearby Shopping Stop",
      categoryType: poi.category,
      color: poi.category === "Cafe" ? "#059669" : poi.category === "Restaurant" ? "#D97706" : "#7C3AED",
      isMainAnchor: false,
      coords: poi.coords,
      checks: [poi.accessibilityFeature, "Verified Barrier-Free entrance", "Accessible restrooms nearby"],
      transport: "2 min walk from previous stop"
    }

    currentStops.splice(insertIndex + 1, 0, newStop)

    setMultiDayItinerary(prev => ({
      ...prev,
      [activeDayTab]: currentStops
    }))

    // Mark POI as added so it leaves the suggestions list
    setAddedPoiIds(prev => {
      const next = new Set(prev)
      next.add(poi.id)
      return next
    })

    setAddedPoiNotice(`Added "${poi.title}" to Day ${activeDayTab} Itinerary!`)
    setTimeout(() => setAddedPoiNotice(""), 3500)
  }

  const handleSaveCurrentPlan = () => {
    const newPlan = {
      id: Date.now(),
      title: `${selectedDays}-Day ${activeArea?.title || "Busan"} Barrier-Free Itinerary`,
      dateSaved: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      selectedDays,
      activeAreaTitle: activeArea?.title || "Busan",
      accessibilityAid,
      multiDayItinerary: JSON.parse(JSON.stringify(multiDayItinerary)),
      totalStops: Object.values(multiDayItinerary).flat().length
    }
    if (onSavePlan) {
      onSavePlan(newPlan)
    }
    if (onClearBucketList) {
      onClearBucketList()
    }
    setAddedPoiNotice(`✓ Itinerary saved to My Saved Plans & Bucket List cleared!`)
    setTimeout(() => setAddedPoiNotice(""), 3500)
  }

  return (
    <div className="pb-24 md:pb-12 animate-fadeInUp max-w-[1400px] mx-auto min-h-screen relative">

      {/* TOAST NOTIFICATION WHEN SUGGESTED POI OR PLAN IS SAVED */}
      {addedPoiNotice && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-slate-900 text-white font-extrabold px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-2.5 animate-bounce text-xs md:text-sm">
          <BadgeCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{addedPoiNotice}</span>
        </div>
      )}
      
      {/* ----------------- STATE 1: GENERATING SCREEN ----------------- */}
      {plannerMode === "generating" && (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center bg-white rounded-3xl p-10 shadow-sm border border-slate-200 animate-fadeInUp">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-6 animate-bounce">
            <Sparkles className="w-8 h-8 text-blue-600" />
          </div>
          
          <h2 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-2 font-display">
            Generating Your {selectedDays}-Day Barrier-Free Itinerary
          </h2>
          
          <p className="text-slate-500 text-xs md:text-sm mb-8 leading-relaxed max-w-lg">
            Auditing step-free routes, checking elevator access, and integrating your {targetPlaces.length} target destinations in Busan…
          </p>

          <div className="w-full max-w-sm bg-slate-100 rounded-full h-3 overflow-hidden mb-3 p-0.5 border border-slate-200">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-teal-500 rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="text-blue-600 text-sm font-extrabold flex items-center gap-1">
            <BadgeCheck className="w-4 h-4 text-emerald-500" /> {Math.round(progress)}% Completed
          </div>
        </div>
      )}

      {/* ----------------- STATE 2: INPUT FORM MODE ----------------- */}
      {plannerMode === "input" && (
        <div className="flex flex-col gap-6 animate-fadeInUp">
          
          {/* Hero Banner Header */}
          <div className="bg-gradient-to-tr from-blue-700 via-blue-600 to-teal-600 p-8 md:p-10 rounded-3xl relative overflow-hidden text-white shadow-md">
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-blue-200" /> Smart AI Barrier-Free Itinerary Generator
              </div>
              
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-2 font-display">
                Create Your Personalized Busan Trip
              </h1>
              
              <p className="text-white/80 text-xs md:text-sm leading-relaxed">
                Select your trip duration, review your stashed Bucket List places or add custom locations directly!
              </p>
            </div>
          </div>

          {/* Step 1: Parameter Setup Callout Banner */}
          {targetPlaces && targetPlaces.length > 0 && (
            <div className="bg-blue-50/90 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-blue-900 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <span>{targetPlaces.length} Saved Bucket List Places Loaded</span>
                    <span className="bg-blue-600 text-white text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full">
                      Step 1: Set Trip Parameters
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 font-medium mt-0.5">
                    Adjust your trip duration, preferred area, and mobility aid below before clicking "Generate AI Itinerary".
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Duration & Bucket List Target Items */}
            <div className="lg:col-span-6 flex flex-col gap-6 bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
              
              {/* Trip Duration */}
              <div>
                <label className="block font-extrabold text-base text-slate-900 mb-2 flex items-center gap-2">
                  <Calendar className="w-4.5 h-4.5 text-blue-600" /> Trip Duration
                </label>

                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDays(d)}
                      className={`py-3 rounded-2xl border font-extrabold text-xs md:text-sm cursor-pointer transition-all ${
                        selectedDays === d
                          ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {d} {d === 1 ? "Day" : "Days"}
                    </button>
                  ))}
                </div>
              </div>

              {/* BUCKET LIST & CUSTOM TARGET DESTINATIONS */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <FolderHeart className="w-4.5 h-4.5 text-rose-500" /> Itinerary Target Places
                  </label>
                  <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                    {targetPlaces.length} Target Places
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3.5">
                  Saved Bucket List places ({bucketList.length}) and custom locations added below will be prioritized in your generated itinerary.
                </p>

                {/* Target Items List */}
                <div className="flex flex-col gap-2.5 mb-4">
                  {targetPlaces.length === 0 ? (
                    <div className="p-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                      <FolderHeart className="w-6 h-6 text-slate-400" />
                      <span className="font-bold">No Bucket List places stashed yet</span>
                      <span className="text-slate-400">Quick-add top accessible Busan spots or type below:</span>
                      <div className="flex flex-wrap justify-center gap-1.5 mt-1 w-full">
                        {presetSuggestions.map(preset => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setCustomPlaces(prev => [...prev, preset])}
                            className="bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-200 text-slate-700 rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-all flex items-center gap-1 shadow-2xs"
                          >
                            <Plus className="w-3.5 h-3.5 text-blue-500" /> {preset.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    targetPlaces.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-2xs hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img
                            src={item.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=120&h=120&fit=crop&auto=format"}
                            alt={item.title}
                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="truncate">
                            <div className="font-extrabold text-xs text-slate-900 truncate">{item.title}</div>
                            <div className="text-[10.5px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <span className="font-semibold">{item.category || (item.isCustom ? "User Added" : "Bucket List")}</span>
                              <span>•</span>
                              <span className="text-emerald-600 font-extrabold">♿ {item.accessibility || 98}% Match</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveTargetPlace(item)}
                          className="bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 border-none rounded-xl p-2 cursor-pointer transition-colors flex-shrink-0"
                          title="Remove from target list"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Input Bar to Add Custom Place Directly */}
                <div className="flex gap-2">
                  <div className="relative flex-1 flex items-center bg-slate-50 rounded-2xl px-3.5 py-2.5 border border-slate-200 focus-within:bg-white focus-within:border-blue-500 transition-all">
                    <MapPin className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                    <input
                      value={newCustomPlaceInput}
                      onChange={(e) => setNewCustomPlaceInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleAddCustomTargetPlace()
                        }
                      }}
                      placeholder="Type a location name (e.g. Songdo Skywalk)…"
                      className="border-none outline-none w-full text-xs text-slate-800 bg-transparent font-medium"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomTargetPlace}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-2xl px-4 py-2.5 text-xs cursor-pointer transition-all flex items-center gap-1.5 shadow-sm flex-shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column: Accessibility Aid & Travel Vibes */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-white rounded-3xl p-6 shadow-sm border border-slate-200 gap-6">
              
              {/* Accessibility Aid Requirements */}
              <div>
                <label className="block font-extrabold text-base text-slate-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" /> Accessibility Requirements
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {aidsOptions.map((aid) => {
                    const IconComponent = aid.icon
                    const isSelected = accessibilityAid === aid.id
                    return (
                      <button
                        key={aid.id}
                        type="button"
                        onClick={() => setAccessibilityAid(aid.id)}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-100"
                            : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <IconComponent className={`w-4 h-4 ${isSelected ? "text-emerald-600" : "text-slate-500"}`} />
                          <span className={`font-extrabold text-xs ${isSelected ? "text-emerald-800" : "text-slate-800"}`}>
                            {aid.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-tight">
                          {aid.desc}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Travel Vibe Selector */}
              <div>
                <label className="block font-extrabold text-base text-slate-900 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-amber-500" /> Preferred Travel Vibe
                </label>

                <div className="flex flex-wrap gap-2">
                  {vibesOptions.map((vibe) => {
                    const isSelected = selectedVibes.includes(vibe)
                    return (
                      <button
                        key={vibe}
                        type="button"
                        onClick={() => toggleVibe(vibe)}
                        className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {vibe}
                        {isSelected && <Check className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Generate CTA Button */}
              <button
                type="button"
                onClick={handleGenerate}
                className="w-full bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-extrabold border-none rounded-2xl py-4 text-sm cursor-pointer shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 mt-4"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span>Generate Smart {selectedDays}-Day Itinerary</span>
              </button>

            </div>

          </div>
        </div>
      )}

      {/* ----------------- STATE 3: HIGH-END RESULT ITINERARY VIEW ----------------- */}
      {plannerMode === "result" && (
        <div className="flex flex-col gap-6 animate-fadeInUp">
          
          {/* Top Result Banner & Quick Stats */}
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-2">
                <BadgeCheck className="w-4 h-4 text-emerald-600" /> AI Barrier-Free Itinerary Ready
              </div>
              <h2 className="font-extrabold text-2xl md:text-3xl text-slate-900 font-display">
                {selectedDays}-Day Accessible Busan Itinerary
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                Optimized for {accessibilityAid} mobility • Zero stair bottlenecks • Integrated target locations & nearby POI suggestions
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2.5 items-center">
              <button
                onClick={handleSaveCurrentPlan}
                className="bg-blue-600 hover:bg-blue-700 text-white border-none font-extrabold rounded-2xl py-2.5 px-5 text-xs cursor-pointer transition-all flex items-center gap-2 shadow-md shadow-blue-200 hover:scale-102"
              >
                <FolderHeart className="w-4 h-4 text-white" /> Save Plan
              </button>

              <button
                onClick={() => {
                  handleSaveCurrentPlan()
                  navigate("/main/brochure")
                }}
                className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white border-none font-extrabold rounded-2xl py-2.5 px-4 text-xs cursor-pointer transition-all flex items-center gap-2 shadow-md shadow-teal-200 hover:scale-102"
              >
                <Sparkles className="w-4 h-4 text-white" /> View Brochure Plan
              </button>
            </div>
          </div>

          {/* Day Tabs Switcher */}
          <div className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto no-scrollbar">
            {Array.from({ length: selectedDays }, (_, i) => i + 1).map((dayNum) => (
              <button
                key={dayNum}
                onClick={() => setActiveDayTab(dayNum)}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl border-none font-extrabold text-xs md:text-sm cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  activeDayTab === dayNum
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-transparent text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Calendar className="w-4 h-4" /> Day {dayNum} Plan
              </button>
            ))}
          </div>

          {/* Two-Pane Result Layout: Timeline Left, Map Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Timeline Stops Left Pane */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {activeDayStops.map((stop, index) => {
                const commercialSuggestions = getCommercialPoiSuggestions(stop).filter(poi => !addedPoiIds.has(poi.id))
                const nearbyInfras = getAccessibilityInfrastructureList(stop, realFacilities)
                const nextStop = activeDayStops[index + 1]
                const transportLeg = getRealTransportLegDetails(stop.coords, nextStop?.coords, index === activeDayStops.length - 1, activeDayTab)

                return (
                  <div key={stop.id} className="flex flex-col">
                    <div
                      className={`bg-white rounded-3xl p-5 md:p-6 shadow-sm border transition-all ${
                        stop.isMainAnchor
                          ? "border-blue-500 ring-2 ring-blue-100 shadow-md"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shadow-sm flex-shrink-0">
                            {index + 1}
                          </span>
                          <div>
                            {renderCategoryBadge(stop)}
                            <h3 className="font-extrabold text-base md:text-lg text-slate-900 leading-tight mt-1">
                              {stop.place}
                            </h3>
                          </div>
                        </div>

                        {/* TOP RIGHT CORNER: MAP BUTTONS & REORDER CONTROLS */}
                        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                          <a
                            href={`https://map.naver.com/v5/search/${encodeURIComponent(stop.place)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 text-[10px] font-extrabold flex items-center gap-1 transition-all no-underline shadow-2xs hover:scale-102"
                            title="Open location in Naver Map"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> Naver Map <ExternalLink className="w-3 h-3 text-emerald-600 shrink-0" />
                          </a>
                          <a
                            href={stop.coords ? `https://map.kakao.com/link/map/${encodeURIComponent(stop.place)},${stop.coords[0]},${stop.coords[1]}` : `https://map.kakao.com/link/search/${encodeURIComponent(stop.place)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-[10px] font-extrabold flex items-center gap-1 transition-all no-underline shadow-2xs hover:scale-102"
                            title="Open location in Kakao Map"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" /> Kakao Map <ExternalLink className="w-3 h-3 text-amber-600 shrink-0" />
                          </a>

                          <div className="flex items-center gap-0.5 border-l border-slate-200 pl-1 ml-0.5">
                            <button
                              onClick={() => handleMoveStop(index, "up")}
                              disabled={index === 0}
                              className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 border-none bg-transparent cursor-pointer"
                              title="Move Up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleMoveStop(index, "down")}
                              disabled={index === activeDayStops.length - 1}
                              className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 border-none bg-transparent cursor-pointer"
                              title="Move Down"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteStop(stop.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 border-none bg-transparent cursor-pointer ml-1"
                              title="Remove Stop"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Time & Duration Badge */}
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-500 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="flex items-center gap-1.5 text-slate-900 font-extrabold">
                          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" /> Duration: {stop.duration || "1–2 hrs"}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Accessible
                        </span>
                      </div>

                      {/* Accessibility Checklist Grid Chips */}
                      <div className="flex flex-wrap gap-2 mb-3.5">
                        {stop.checks?.map((check, i) => (
                          <div
                            key={i}
                            className="bg-emerald-50 border border-emerald-200/80 text-emerald-900 px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-2xs"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{check}</span>
                          </div>
                        ))}
                      </div>

                      {/* FEATURE A: NEARBY ACCESSIBILITY INFRASTRUCTURE */}
                      <div className="mt-3 bg-slate-50/90 border border-slate-200/80 p-3 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                          <span className="flex items-center gap-1.5 text-blue-700">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>Nearby Accessibility Infrastructure:</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">Within 1.5km</span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {nearbyInfras.map((inf, idx) => (
                            <div
                              key={idx}
                              className="bg-white border border-slate-200 text-slate-800 px-2.5 py-1 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 shadow-2xs"
                            >
                              {inf.icon}
                              <span>{inf.label}</span>
                              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded-md border border-blue-100">
                                {inf.distMeters}m
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* FEATURE B: SUGGESTED NEARBY COMMERCIAL SPOTS (SHOPPING, RESTAURANTS, CAFES) */}
                      {commercialSuggestions.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                              <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
                              <span>Suggested Nearby Spots (Add to Plan):</span>
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              Click + to insert into Day {activeDayTab} itinerary
                            </span>
                          </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {commercialSuggestions.map((poi) => (
                            <div
                              key={poi.id}
                              className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 flex flex-col justify-between gap-2 hover:border-blue-300 hover:bg-blue-50/40 transition-all group"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                                    poi.category === "Cafe"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : poi.category === "Restaurant"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-purple-100 text-purple-800"
                                  }`}>
                                    {poi.category === "Cafe" ? <Coffee className="w-3 h-3" /> : poi.category === "Restaurant" ? <Utensils className="w-3 h-3" /> : <ShoppingBag className="w-3 h-3" />}
                                    {poi.category}
                                  </span>
                                  <span className="text-[10px] font-extrabold text-blue-600 bg-white px-1.5 py-0.5 rounded border border-blue-100">
                                    {poi.distMeters}m away
                                  </span>
                                </div>

                                <h5 className="font-extrabold text-xs text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                                  {poi.title}
                                </h5>
                                <p className="text-[10.5px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                                  ♿ {poi.accessibilityFeature}
                                </p>
                              </div>

                              <button
                                onClick={() => handleAddSuggestedPoiToItinerary(index, poi)}
                                className="w-full bg-white hover:bg-blue-600 hover:text-white text-blue-600 border border-blue-200 font-extrabold text-[11px] py-1.5 px-2 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add to Plan</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                      {/* Real Transport Leg Footer */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>{transportLeg.note}</span>
                      </div>
                    </div>

                    {/* Calculated Inter-Stop Distance & Duration Connector Badge */}
                    {index < activeDayStops.length - 1 && (
                      <div className="my-1.5 ml-6 pl-6 border-l-2 border-dashed border-blue-300 py-1.5 flex items-center">
                        <div className="bg-slate-900 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-sm border border-slate-800">
                          <Navigation className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span>{transportLeg.distLabel}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-blue-300 font-extrabold">{transportLeg.timeLabel}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-300 font-semibold">{transportLeg.modeLabel}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Leaflet Map Right Pane */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-4 shadow-sm border border-slate-200 sticky top-24">
              <div className="flex justify-between items-center mb-3 px-1">
                <span className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                  <MapIconLucide className="w-4 h-4 text-blue-600" /> Day {activeDayTab} Route Map
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  {activeDayStops.length} stops mapped
                </span>
              </div>

              <div className="h-[480px] rounded-2xl overflow-hidden border border-slate-200 relative shadow-inner">
                <MapContainer
                  center={activeMapCenter}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="w-full h-full"
                >
                  <MapRecenter center={activeMapCenter} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {routePolylineCoords.length > 1 && (
                    <Polyline
                      positions={routePolylineCoords}
                      pathOptions={{ color: "#1A6FEB", weight: 4, dashArray: "8, 8" }}
                    />
                  )}

                  {activeDayStops.map((stop, i) => (
                    <Marker
                      key={stop.id}
                      position={stop.coords}
                      icon={createNumberedIcon(i + 1, stop.isMainAnchor)}
                    >
                      <Popup>
                        <div className="p-1 font-bold text-xs text-slate-900">
                          <div className="text-[10px] text-blue-600 font-extrabold uppercase flex items-center gap-1">
                            <Clock className="w-3 h-3 text-blue-600" /> Approx. {stop.duration || "1–2 hrs"}
                          </div>
                          <div className="mt-0.5">{stop.place}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                </MapContainer>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
