import { useState, useMemo, useEffect } from "react"
import { useRouter } from "../../components/router/Router"
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet"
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
  ChevronRight,
  X,
  ExternalLink,
  Sparkles,
  Navigation,
  Eye,
  Building2,
  Coffee,
  Trees,
  Utensils,
  ShoppingBag,
  Palmtree,
  ArrowUpDown,
  RotateCcw,
  Check,
  Footprints,
  Bus,
  BadgeCheck
} from "lucide-react"

// CUSTOM LEAFLET MARKER ICON GENERATOR
const createImageMarkerIcon = (imageUrl, rating, isActive) => {
  return L.divIcon({
    className: "custom-leaflet-marker",
    html: `
      <div class="leaflet-image-marker ${isActive ? "is-active" : ""}">
        <img src="${imageUrl}" alt="" />
        <span class="star-badge">★ ${rating}</span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  })
}

// MAP RE-CENTER UTILITY
function MapAutoFly({ center, zoom = 13 }) {
  const map = useMap()
  useEffect(() => {
    if (center && center.length === 2) {
      map.flyTo(center, zoom, { duration: 0.8 })
    }
  }, [center, zoom, map])
  return null
}

export default function ExploreView({ themeColor, places: propPlaces, bucketList = [], onToggleBucketList }) {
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
  const [selectedDestinationId, setSelectedDestinationId] = useState(1)
  const [selectedFeatureFilters, setSelectedFeatureFilters] = useState([])
  const [sortBy, setSortBy] = useState("recommended") // "recommended" | "accessibility" | "rating" | "distance"
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false)
  const [drawerDestination, setDrawerDestination] = useState(null)

  // Watch URL changes for navigation triggers
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlView = params.get("view")
    if (urlView === "map" || urlView === "grid") {
      setViewMode(urlView)
    }
  }, [window.location.search])

  // MAIN DESTINATIONS DATASET
  const mainDestinations = useMemo(() => [
    {
      id: 1,
      title: "Haeundae Beach Boardwalk",
      category: "Attractions",
      rating: 4.9,
      reviewsCount: 342,
      distance: "2.1 km",
      time: "12",
      accessibility: 98,
      coords: [35.1587, 129.1604],
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=600&h=400&fit=crop&auto=format",
      description: "Korea's premier accessible beachfront featuring a 1.5 km continuous step-free wooden boardwalk, complimentary beach wheelchair loans, and shaded rest pavilions.",
      badges: ["Boardwalk", "Beach Restroom", "Elevator Access", "Accessible Parking"],
      facilities: ["Step-Free", "Elevator", "Accessible Restroom", "Tactile Path"]
    },
    {
      id: 2,
      title: "Gamcheon Culture Village",
      category: "Culture",
      rating: 4.7,
      reviewsCount: 218,
      distance: "5.8 km",
      time: "20",
      accessibility: 86,
      coords: [35.0975, 129.0106],
      image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=600&h=400&fit=crop&auto=format",
      description: "Iconic colorful hillside village with specially paved barrier-free main routes, elevator galleries, and panoramic lookout decks.",
      badges: ["Paved Paths", "Shuttle Bus", "Rest Areas"],
      facilities: ["Elevator", "Shuttle Bus", "Step-Free"]
    },
    {
      id: 3,
      title: "Café Momos Flagship",
      category: "Cafés",
      rating: 4.8,
      reviewsCount: 412,
      distance: "0.8 km",
      time: "5",
      accessibility: 100,
      coords: [35.1550, 129.1550],
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=600&h=400&fit=crop&auto=format",
      description: "Award-winning specialty roastery offering step-free zero-threshold entries, wide maneuvering aisles, height-adjustable coffee tables, and braille menus.",
      badges: ["Step-Free Entry", "Wide Aisles", "Braille Menu", "Quiet Hours"],
      facilities: ["Step-Free", "Accessible Restroom", "Braille Menu"]
    },
    {
      id: 4,
      title: "Dongbaekseom Coastal Park",
      category: "Nature",
      rating: 4.6,
      reviewsCount: 189,
      distance: "3.2 km",
      time: "14",
      accessibility: 92,
      coords: [35.1520, 129.1510],
      image: "https://images.unsplash.com/photo-1779233106518-98bb34a1d66b?w=600&h=400&fit=crop&auto=format",
      description: "Scenic pine-forested coastal peninsula featuring a flat circular wooden loop with unobstructed views of Haeundae Beach and Gwangan Bridge.",
      badges: ["Flat Walkway", "Ocean View", "Accessible Parking"],
      facilities: ["Step-Free", "Accessible Restroom"]
    },
    {
      id: 5,
      title: "BIFF Square Cultural Alley",
      category: "Culture",
      rating: 4.7,
      reviewsCount: 275,
      distance: "4.2 km",
      time: "18",
      accessibility: 89,
      coords: [35.0990, 129.0280],
      image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=600&h=400&fit=crop&auto=format",
      description: "World-famous cinema street with wide flat paved walkways, lowered food vendor stalls, and tactile ground indicators for visually impaired visitors.",
      badges: ["Step-Free Path", "Low Stalls", "Tactile Map"],
      facilities: ["Step-Free", "Tactile Path"]
    },
    {
      id: 6,
      title: "Sky Café Rooftop Lounge",
      category: "Cafés",
      rating: 4.8,
      reviewsCount: 154,
      distance: "1.1 km",
      time: "8",
      accessibility: 95,
      coords: [35.1570, 129.1630],
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop&auto=format",
      description: "Panoramically glazed rooftop café with direct high-capacity elevator access, low-counter ordering bars, and universal barrier-free stalls.",
      badges: ["Elevator Access", "Wide Tables", "Induction Loop"],
      facilities: ["Elevator", "Step-Free", "Accessible Restroom"]
    },
    {
      id: 7,
      title: "Jagalchi Market Sky Terrace",
      category: "Dining",
      rating: 4.7,
      reviewsCount: 310,
      distance: "5.1 km",
      time: "22",
      accessibility: 94,
      coords: [35.0968, 129.0306],
      image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&h=400&fit=crop&auto=format",
      description: "Historic seafood market featuring modern elevator towers, step-free access to all floor dining halls, and an oceanfront viewing deck.",
      badges: ["Elevator Tower", "Step-Free Dining", "Accessible Restroom"],
      facilities: ["Elevator", "Step-Free", "Accessible Restroom"]
    },
    {
      id: 8,
      title: "Osiria Coastal Promenade",
      category: "Nature",
      rating: 4.9,
      reviewsCount: 165,
      distance: "7.4 km",
      time: "25",
      accessibility: 99,
      coords: [35.1950, 129.2230],
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&h=400&fit=crop&auto=format",
      description: "State-of-the-art barrier-free oceanfront walk complete with tactile guidance, solar resting pavilions, electric wheelchair charging stations.",
      badges: ["Wheelchair Charging", "Tactile Guide", "Zero Incline"],
      facilities: ["Step-Free", "Tactile Path", "Accessible Restroom"]
    }
  ], [])

  // CATEGORIES DEFINITION
  const categoryTabs = [
    { id: "All", label: "All", icon: Sparkles },
    { id: "Attractions", label: "Attractions", icon: Palmtree },
    { id: "Cafés", label: "Cafés", icon: Coffee },
    { id: "Culture", label: "Culture", icon: Building2 },
    { id: "Nature", label: "Nature", icon: Trees },
    { id: "Dining", label: "Dining", icon: Utensils }
  ]

  // FEATURE FILTERS DEFINITION
  const availableFeatures = [
    { id: "Step-Free", label: "Step-Free Entry", icon: ShieldCheck },
    { id: "Elevator", label: "Elevator Access", icon: Building2 },
    { id: "Accessible Restroom", label: "Accessible Restroom", icon: CheckCircle2 },
    { id: "Tactile Path", label: "Tactile Ground Paths", icon: Footprints },
    { id: "Braille Menu", label: "Braille / Audio Menu", icon: Eye },
    { id: "Shuttle Bus", label: "Accessible Transport", icon: Bus }
  ]

  const toggleFeatureFilter = (featureId) => {
    setSelectedFeatureFilters(prev =>
      prev.includes(featureId) ? prev.filter(f => f !== featureId) : [...prev, featureId]
    )
  }

  // CHECK IF DESTINATION IS IN BUCKET LIST
  const isInBucketList = (placeId) => {
    return bucketList.some(item => item.id === placeId)
  }

  const handleToggleBucketListClick = (dest, e) => {
    if (e) e.stopPropagation()
    if (onToggleBucketList) {
      onToggleBucketList(dest)
    }
  }

  // FILTERED & SORTED DESTINATIONS
  const filteredDestinations = useMemo(() => {
    let result = mainDestinations.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false

      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase()
        const matchTitle = item.title.toLowerCase().includes(query)
        const matchDesc = item.description.toLowerCase().includes(query)
        const matchCat = item.category.toLowerCase().includes(query)
        if (!matchTitle && !matchDesc && !matchCat) return false
      }

      if (selectedFeatureFilters.length > 0) {
        const hasAllFeatures = selectedFeatureFilters.every(feat => item.facilities?.includes(feat))
        if (!hasAllFeatures) return false
      }

      return true
    })

    return result.sort((a, b) => {
      if (sortBy === "accessibility") return b.accessibility - a.accessibility
      if (sortBy === "rating") return b.rating - a.rating
      if (sortBy === "distance") return parseFloat(a.distance) - parseFloat(b.distance)
      return a.id - b.id
    })
  }, [mainDestinations, selectedCategory, searchQuery, selectedFeatureFilters, sortBy])

  const selectedDestination = useMemo(() => {
    return filteredDestinations.find(d => d.id === selectedDestinationId) || filteredDestinations[0] || mainDestinations[0]
  }, [filteredDestinations, selectedDestinationId, mainDestinations])

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId)
    const matched = mainDestinations.filter((item) => {
      if (catId === "All") return true
      return item.category === catId
    })
    if (matched.length > 0) {
      setSelectedDestinationId(matched[0].id)
    }
  }

  const clearAllFilters = () => {
    setSelectedCategory("All")
    setSearchQuery("")
    setSelectedFeatureFilters([])
    setSortBy("recommended")
  }

  return (
    <div className="pb-24 md:pb-12 animate-fadeInUp max-w-[1400px] mx-auto min-h-screen">
      
      {/* EXPLORE MODE TOGGLE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold mb-1.5">
            <BadgeCheck className="w-4 h-4 text-blue-600" /> Verified Barrier-Free Spots
          </div>
          <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 tracking-tight font-display">
            Explore Busan Destinations
          </h1>
        </div>

        {/* Strictly 2 Layout Modes: Grid (▦) and Map (🗺️) */}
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

      {/* ----------------- MODE 1: GRID VIEW ----------------- */}
      {viewMode === "grid" && (
        <div className="flex flex-col gap-6 animate-fadeInUp">
          
          {/* Top Search & Filter Header Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            
            {/* Search Input Bar */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center mb-5">
              <div className="relative flex-1 flex items-center bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                <Search className="w-4 h-4 text-slate-400 mr-2.5 flex-shrink-0" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search locations, boardwalks, cafés, or accessible facilities…"
                  className="border-none outline-none w-full text-xs md:text-sm text-slate-800 bg-transparent font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="bg-slate-200 hover:bg-slate-300 border-none rounded-full p-1 cursor-pointer text-slate-600 transition-colors ml-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Advanced Accessibility Filter Button */}
              <button
                onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                className={`border rounded-2xl px-4 py-3 text-xs md:text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  isFilterPanelOpen || selectedFeatureFilters.length > 0
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Feature Filters</span>
                {selectedFeatureFilters.length > 0 && (
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center font-extrabold ml-1">
                    {selectedFeatureFilters.length}
                  </span>
                )}
              </button>

              {/* Sort Selector */}
              <div className="relative flex items-center bg-white border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-700">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 mr-2" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-none outline-none cursor-pointer font-bold text-xs text-slate-800 pr-1"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="accessibility">Sort: Highest Score %</option>
                  <option value="rating">Sort: Top Rated</option>
                  <option value="distance">Sort: Nearest First</option>
                </select>
              </div>
            </div>

            {/* Category Pills Bar */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar items-center pb-1">
              {categoryTabs.map((cat) => {
                const IconComp = cat.icon
                const isActive = cat.id === selectedCategory
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`flex-shrink-0 border-none rounded-2xl px-4 py-2.5 text-xs md:text-sm font-bold cursor-pointer transition-all flex items-center gap-2 ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80"
                    }`}
                  >
                    <IconComp className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span>{cat.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Collapsible Feature Filters */}
            {isFilterPanelOpen && (
              <div className="mt-4 pt-4 border-t border-dashed border-slate-200 animate-fadeInUp">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Filter by Specific Facilities:
                  </span>
                  {(selectedFeatureFilters.length > 0 || searchQuery || selectedCategory !== "All") && (
                    <button
                      onClick={clearAllFilters}
                      className="bg-transparent border-none text-xs font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {availableFeatures.map((feat) => {
                    const FeatIcon = feat.icon
                    const isSelected = selectedFeatureFilters.includes(feat.id)
                    return (
                      <button
                        key={feat.id}
                        onClick={() => toggleFeatureFilter(feat.id)}
                        className={`border-none rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
                          isSelected
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        <FeatIcon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-emerald-600"}`} />
                        <span>{feat.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 ml-1 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

          </div>

          {/* Places 4-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredDestinations.map((dest) => {
              const inBucket = isInBucketList(dest.id)
              return (
                <div
                  key={dest.id}
                  onClick={() => setDrawerDestination(dest)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 cursor-pointer custom-card-hover flex flex-col justify-between transition-all"
                >
                  <div className="relative h-[170px] bg-slate-100">
                    <img src={dest.image} alt={dest.title} className="w-full h-full object-cover block" />
                    
                    {/* Add to Bucket List Heart Button */}
                    <button
                      onClick={(e) => handleToggleBucketListClick(dest, e)}
                      className={`absolute top-3 right-3 border-none rounded-full w-9 h-9 flex items-center justify-center cursor-pointer shadow-md transition-all ${
                        inBucket ? "bg-rose-500 text-white" : "bg-white/90 hover:bg-white text-slate-600"
                      }`}
                      title={inBucket ? "Remove from Bucket List" : "Add to Bucket List"}
                    >
                      <FolderHeart className="w-4 h-4" />
                    </button>

                    <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold py-1 px-3 rounded-full backdrop-blur-xs flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-400" /> {dest.category}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 mb-1.5 leading-tight truncate">
                        {dest.title}
                      </h3>

                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                        <span className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {dest.rating}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1 font-semibold text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" /> {dest.distance}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1 font-semibold text-slate-600">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {dest.time}m
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {dest.facilities?.slice(0, 2).map((fac) => (
                          <span key={fac} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" /> {fac}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold py-1 px-2.5 rounded-full bg-emerald-50 text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> {dest.accessibility}% Match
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

      {/* ----------------- MODE 2: FULL-SCREEN MAP MODE WITH FLOATING SEARCH CARD ----------------- */}
      {viewMode === "map" && (
        <div className="relative w-full h-[calc(100vh-140px)] rounded-3xl overflow-hidden shadow-inner border border-slate-200 animate-fadeInUp">
          
          {/* LEAFLET MAP (Takes Full Area) */}
          <MapContainer
            center={selectedDestination.coords}
            zoom={13}
            scrollWheelZoom={false}
            className="w-full h-full z-0"
          >
            <MapAutoFly center={selectedDestination.coords} zoom={13} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Circle
              center={selectedDestination.coords}
              radius={800}
              pathOptions={{
                color: "#1A6FEB",
                fillColor: "#1A6FEB",
                fillOpacity: 0.12,
                dashArray: "6, 6"
              }}
            />

            {filteredDestinations.map((dest) => (
              <Marker
                key={dest.id}
                position={dest.coords}
                icon={createImageMarkerIcon(dest.image, dest.rating, dest.id === selectedDestination.id)}
                eventHandlers={{
                  click: () => setSelectedDestinationId(dest.id)
                }}
              >
                <Popup>
                  <div className="p-1.5 min-w-[210px]">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-500" /> {dest.category}
                    </div>
                    <div className="font-extrabold text-sm text-slate-900 leading-tight mb-1">
                      {dest.title}
                    </div>
                    <div className="flex items-center gap-2 text-xs mb-3">
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {dest.rating}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> {dest.accessibility}% Match
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => handleToggleBucketListClick(dest)}
                        className={`w-full border-none rounded-lg py-1.5 px-2 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                          isInBucketList(dest.id)
                            ? "bg-rose-500 text-white"
                            : "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100"
                        }`}
                      >
                        <FolderHeart className="w-3.5 h-3.5" />
                        <span>{isInBucketList(dest.id) ? "In Bucket List" : "+ Add to Bucket List"}</span>
                      </button>

                      <button
                        onClick={() => setDrawerDestination(dest)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none rounded-lg py-1.5 px-2 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Quick View Details
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          </MapContainer>

          {/* FLOATING SEARCH & FILTER CARD OVERLAY (Top-Left on Map) */}
          <div className="absolute top-4 left-4 z-[1000] w-[calc(100%-32px)] sm:w-[380px] bg-white/95 backdrop-blur-md p-4.5 rounded-3xl border border-slate-200/90 shadow-xl max-h-[calc(100%-32px)] overflow-y-auto flex flex-col gap-3.5">
            
            {/* Search Input */}
            <div className="relative flex items-center bg-slate-100/90 rounded-2xl px-3.5 py-2.5 border border-slate-200 focus-within:bg-white focus-within:border-blue-500 transition-all">
              <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search spots on map…"
                className="border-none outline-none w-full text-xs text-slate-800 bg-transparent font-medium"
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

            {/* Category Scroll Pills */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar items-center pb-1">
              {categoryTabs.map((cat) => {
                const IconComp = cat.icon
                const isActive = cat.id === selectedCategory
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`flex-shrink-0 border-none rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <IconComp className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span>{cat.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Active Plotted Spots Count */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 pt-2 border-t border-slate-100">
              <span className="flex items-center gap-1 text-slate-800">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Plotted: {filteredDestinations.length} Places
              </span>
              <span className="text-[11px] text-blue-600 font-extrabold">
                {selectedDestination.title}
              </span>
            </div>

            {/* Currently Selected Destination Quick Action Pill */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <img src={selectedDestination.image} alt={selectedDestination.title} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                <div className="truncate">
                  <div className="font-extrabold text-xs text-slate-900 truncate">{selectedDestination.title}</div>
                  <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> {selectedDestination.accessibility}% Score
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleToggleBucketListClick(selectedDestination)}
                className={`p-2 rounded-xl border-none cursor-pointer flex items-center justify-center transition-colors flex-shrink-0 ${
                  isInBucketList(selectedDestination.id)
                    ? "bg-rose-500 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-500 shadow-2xs"
                }`}
                title={isInBucketList(selectedDestination.id) ? "Remove from Bucket List" : "Add to Bucket List"}
              >
                <FolderHeart className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Floating Re-center Compass Button */}
          <button
            onClick={() => setSelectedDestinationId(selectedDestination.id)}
            className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-slate-800 border border-slate-200 rounded-2xl p-3 shadow-lg z-[1000] cursor-pointer flex items-center gap-2 font-bold text-xs transition-colors backdrop-blur-md"
          >
            <Compass className="w-4 h-4 text-blue-600" /> Recenter Map
          </button>
        </div>
      )}

      {/* QUICK PLACE PREVIEW SIDE DRAWER */}
      {drawerDestination && (
        <>
          <div className="drawer-overlay" onClick={() => setDrawerDestination(null)} />
          <div className="bucket-drawer open p-6 overflow-y-auto">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> {drawerDestination.category}
              </span>
              <button
                onClick={() => setDrawerDestination(null)}
                className="bg-slate-100 hover:bg-slate-200 border-none rounded-full p-2 text-slate-600 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Cover Photo */}
            <div className="relative h-48 rounded-2xl overflow-hidden bg-slate-100 mb-4 shadow-sm">
              <img src={drawerDestination.image} alt={drawerDestination.title} className="w-full h-full object-cover" />
              
              {/* Add to Bucket List Button */}
              <button
                onClick={() => handleToggleBucketListClick(drawerDestination)}
                className={`absolute top-3 right-3 border-none rounded-full w-9 h-9 flex items-center justify-center cursor-pointer shadow-md transition-all ${
                  isInBucketList(drawerDestination.id) ? "bg-rose-500 text-white" : "bg-white/90 hover:bg-white text-slate-700"
                }`}
              >
                <FolderHeart className="w-4 h-4" />
              </button>

              <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white text-xs font-bold py-1 px-3 rounded-full backdrop-blur-xs flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {drawerDestination.rating} ({drawerDestination.reviewsCount} reviews)
              </span>
            </div>

            <h2 className="font-extrabold text-xl text-slate-900 mb-2 leading-tight">
              {drawerDestination.title}
            </h2>

            {/* Distance & Duration */}
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500 mb-4 pb-3 border-b border-slate-100">
              <span className="flex items-center gap-1 text-slate-700">
                <MapPin className="w-4 h-4 text-blue-600" /> {drawerDestination.distance} away
              </span>
              <span className="flex items-center gap-1 text-slate-700">
                <Clock className="w-4 h-4 text-slate-400" /> {drawerDestination.time} min travel
              </span>
            </div>

            {/* Accessibility Score Gauge */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Accessibility Audit Score
                </span>
                <span className="text-sm font-extrabold text-emerald-700">
                  {drawerDestination.accessibility}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-emerald-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                  style={{ width: `${drawerDestination.accessibility}%` }}
                />
              </div>
            </div>

            {/* Facilities Checklist */}
            <div className="mb-6">
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-2.5">
                Verified Facilities:
              </h4>
              <div className="flex flex-col gap-2">
                {drawerDestination.facilities?.map((facility) => (
                  <div key={facility} className="flex items-center gap-2.5 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{facility}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-1.5">
                About this location:
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {drawerDestination.description}
              </p>
            </div>

            {/* Drawer Actions Footer */}
            <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              <button
                onClick={() => handleToggleBucketListClick(drawerDestination)}
                className={`w-full font-extrabold border-none rounded-2xl py-3 text-xs cursor-pointer transition-all flex items-center justify-center gap-2 shadow-sm ${
                  isInBucketList(drawerDestination.id)
                    ? "bg-rose-500 text-white"
                    : "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100"
                }`}
              >
                <FolderHeart className="w-4 h-4" />
                <span>{isInBucketList(drawerDestination.id) ? "In Bucket List (Click to Remove)" : "Add to Stashed Bucket List"}</span>
              </button>

              <button
                onClick={() => navigate(`/main/place/${drawerDestination.id}`)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none rounded-2xl py-3 text-xs font-extrabold cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-200"
              >
                <span>View Full Location Profile</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>

          </div>
        </>
      )}

    </div>
  )
}
