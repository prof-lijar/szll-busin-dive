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
  Award
} from "lucide-react"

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

  if (labelLower.includes("dining") || labelLower.includes("eating") || labelLower.includes("food") || labelLower.includes("lunch") || labelLower.includes("seafood")) {
    return (
      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1.5 w-fit">
        <Utensils className="w-3.5 h-3.5 text-amber-600" /> Eating & Dining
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
    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 flex items-center gap-1.5 w-fit">
      <Trees className="w-3.5 h-3.5 text-purple-600" /> {label}
    </span>
  )
}

export default function PlannerView({ themeColor, alternatePlaces = [], bucketList = [], onToggleBucketList }) {
  const { navigate } = useRouter()
  
  // INPUT FORM STATES
  const [selectedDays, setSelectedDays] = useState(2) // 1 to 5 days
  const [selectedAreaId, setSelectedAreaId] = useState("haeundae")
  const [selectedVibes, setSelectedVibes] = useState(["Cultural", "Relaxing"])
  const [accessibilityAid, setAccessibilityAid] = useState("Wheelchair")
  
  // CUSTOM USER-ADDED PLACES STATE
  const [customPlaces, setCustomPlaces] = useState([])
  const [newCustomPlaceInput, setNewCustomPlaceInput] = useState("")

  // PRESET SUGGESTIONS FOR QUICK ADD
  const presetSuggestions = useMemo(() => [
    { id: 901, title: "Haeundae Beach Boardwalk", category: "Attractions", image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=200&h=200&fit=crop&auto=format", accessibility: 98, isCustom: true },
    { id: 902, title: "Gamcheon Culture Village", category: "Culture", image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=200&h=200&fit=crop&auto=format", accessibility: 86, isCustom: true },
    { id: 903, title: "Café Momos Flagship", category: "Cafés", image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=200&h=200&fit=crop&auto=format", accessibility: 100, isCustom: true },
    { id: 904, title: "BIFF Square Alley", category: "Culture", image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=200&h=200&fit=crop&auto=format", accessibility: 89, isCustom: true }
  ], [])

  // REACTIVELY COMBINE BUCKET LIST ITEMS & CUSTOM USER PLACES
  const targetPlaces = useMemo(() => {
    const bucketIds = (bucketList || []).map(b => b.id)
    const uniqueCustoms = customPlaces.filter(c => !bucketIds.includes(c.id))
    return [...(bucketList || []), ...uniqueCustoms]
  }, [bucketList, customPlaces])

  // MODAL & STEP STATES
  const [plannerMode, setPlannerMode] = useState("input") // "input" | "generating" | "result"
  const [progress, setProgress] = useState(0)
  const [activeDayTab, setActiveDayTab] = useState(1)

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

  // MULTI-DAY ITINERARY DATA STRUCTURE
  const [multiDayItinerary, setMultiDayItinerary] = useState({})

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

  // DYNAMIC GENERATION FOR ALL SELECTED DAYS
  const handleGenerate = () => {
    setPlannerMode("generating")
    setProgress(0)
    
    const newItinerary = {}
    const areaCoords = activeArea.coords
    
    for (let day = 1; day <= selectedDays; day++) {
      const targetForDay = targetPlaces[day - 1] || targetPlaces[(day - 1) % Math.max(1, targetPlaces.length)]
      
      newItinerary[day] = [
        {
          id: day * 100 + 1,
          time: "09:30 AM",
          duration: "1.5 hrs",
          place: day === 1 && targetForDay?.title ? `${targetForDay.title} — Morning Start` : `Café Momos (Day ${day} Morning)`,
          categoryLabel: "Morning Start",
          categoryType: "Café",
          color: "#059669",
          isMainAnchor: false,
          coords: [areaCoords[0] + (day - 1) * 0.004, areaCoords[1] + (day - 1) * 0.004],
          checks: ["Step-free entrance & wide aisles", "Accessible restroom", "Tactile guidance"],
          transport: "8 min walk to Main Attraction"
        },
        {
          id: day * 100 + 2,
          time: "11:15 AM",
          duration: "2.5 hrs",
          place: targetForDay?.title || (day === 1 ? "Haeundae Beach Boardwalk" : day === 2 ? "Gamcheon Culture Village" : "Gwangalli Ocean Promenade"),
          categoryLabel: targetForDay?.isCustom ? "Custom Target Spot" : "Main Anchor Attraction",
          categoryType: "Main Attraction",
          color: "#1A6FEB",
          isMainAnchor: true,
          coords: targetForDay?.coords || [areaCoords[0] + 0.002, areaCoords[1] + 0.002],
          checks: ["100% Step-free paved boardwalk", "Free beach wheelchair rental", "Shaded pavilions every 300m"],
          transport: "10 min transit to Seafood Dining"
        },
        {
          id: day * 100 + 3,
          time: "02:00 PM",
          duration: "1.5 hrs",
          place: `Busan Gourmet Seafood & Dining (Day ${day})`,
          categoryLabel: "Lunch & Dining",
          categoryType: "Dining",
          color: "#D97706",
          isMainAnchor: false,
          coords: [areaCoords[0] - 0.003, areaCoords[1] + 0.003],
          checks: ["Low dining counter tables", "Wide ramp entrance", "Accessible restroom"],
          transport: "12 min walk to Afternoon Spot"
        },
        {
          id: day * 100 + 4,
          time: "04:30 PM",
          duration: "2 hrs",
          place: `Cultural Park Observatory Deck (Day ${day})`,
          categoryLabel: "Afternoon Activity",
          categoryType: "Activity",
          color: "#7C3AED",
          isMainAnchor: false,
          coords: [areaCoords[0] + 0.004, areaCoords[1] - 0.004],
          checks: ["High-capacity elevator towers", "Tactile maps & audio guides"],
          transport: `Day ${day} Itinerary Complete`
        }
      ]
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

  return (
    <div className="pb-24 md:pb-12 animate-fadeInUp max-w-[1400px] mx-auto min-h-screen">
      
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
                Optimized for {accessibilityAid} mobility • Zero stair bottlenecks • Integrated target locations
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2.5 items-center">
              <button
                onClick={() => setPlannerMode("input")}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 border-none font-extrabold rounded-2xl py-2.5 px-4 text-xs cursor-pointer transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-slate-600" /> Edit Parameters
              </button>
              <button
                onClick={() => window.print()}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-none font-extrabold rounded-2xl py-2.5 px-4 text-xs cursor-pointer transition-colors flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print / Export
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
              {activeDayStops.map((stop, index) => (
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

                    {/* Reorder & Action Controls */}
                    <div className="flex items-center gap-1">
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

                  {/* Time & Duration Badge */}
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="flex items-center gap-1 text-slate-800">
                      <Clock className="w-3.5 h-3.5 text-blue-600" /> {stop.time} ({stop.duration})
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Accessible
                    </span>
                  </div>

                  {/* Accessibility Checklist */}
                  <div className="flex flex-col gap-1.5 mb-3">
                    {stop.checks?.map((check, i) => (
                      <div key={i} className="text-xs text-slate-600 flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>{check}</span>
                      </div>
                    ))}
                  </div>

                  {/* Transport Leg Footer */}
                  <div className="pt-2.5 border-t border-slate-100 text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-blue-500" />
                    <span>{stop.transport}</span>
                  </div>
                </div>

                {/* Minimal Inter-Stop Distance & Duration Connector Badge */}
                {index < activeDayStops.length - 1 && (
                  <div className="my-1.5 ml-6 pl-6 border-l-2 border-dashed border-blue-300 py-1.5 flex items-center">
                    <div className="bg-slate-900 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-sm border border-slate-800">
                      <Navigation className="w-3.5 h-3.5 text-blue-400" />
                      <span>{index === 0 ? "1.2 km" : index === 1 ? "3.4 km" : index === 2 ? "800 m" : "2.1 km"}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-blue-300 font-extrabold">{index === 0 ? "8 min walk" : index === 1 ? "12 min taxi" : index === 2 ? "5 min walk" : "10 min transit"}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300 font-semibold">{index === 0 ? "Step-Free Paved Path" : index === 1 ? "Accessible Taxi" : index === 2 ? "Flat Boardwalk" : "Low-Floor Bus #1003"}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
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
                          <div className="text-[10px] text-blue-600 uppercase">{stop.time}</div>
                          {stop.place}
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
