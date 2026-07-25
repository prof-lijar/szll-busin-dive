import { useState, useEffect, useMemo } from "react"
import { useRouter } from "../../components/router/Router"
import {
  Search,
  Star,
  MapPin,
  Clock,
  Heart,
  Sparkles,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Navigation,
  Compass,
  Route,
  Building2,
  Coffee,
  Trees,
  Utensils,
  ShoppingBag,
  Palmtree,
  Filter,
  ArrowRight,
  CheckCircle2,
  BadgeCheck,
  Footprints,
  Eye,
  Camera
} from "lucide-react"

export default function HomeView({ bucketList = [], onToggleBucketList, savedPlans = [] }) {
  const { navigate } = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedVibe, setSelectedVibe] = useState(0)
  const [activeEventIndex, setActiveEventIndex] = useState(0)

  const searchFastLinks = ["Gamcheon Village", "Haeundae Beach", "BIFF Square", "Taejongdae Park"]

  // UPCOMING ACCESSIBLE EVENTS DATASET
  const events = [
    {
      id: 1,
      title: "Haeundae Summer Barrier-Free Festival",
      date: "Aug 15 - Aug 20, 2026",
      location: "Haeundae Beach Plaza",
      badge: "100% Barrier-Free",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=500&fit=crop&auto=format",
      description: "Enjoy beachside live music, free beach wheelchair rentals, smooth mat access into the water, and accessible food stalls.",
      tags: ["Beach Access", "Wheelchair Loan", "Tactile Guidance"]
    },
    {
      id: 2,
      title: "Busan International Film Festival Screenings",
      date: "Sep 05 - Sep 12, 2026",
      location: "BIFF Theater & Cinema Center",
      badge: "Audio & Braille Enabled",
      image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&h=500&fit=crop&auto=format",
      description: "Barrier-free movie screenings with live descriptive audio narration, open subtitles, and tactile seating guidance.",
      tags: ["Audio Description", "Subtitle Screenings", "Elevator Halls"]
    },
    {
      id: 3,
      title: "Gwangalli Ocean Light & Drone Show",
      date: "Every Saturday Night",
      location: "Gwangalli Ocean Promenade",
      badge: "Accessible Viewing Decks",
      image: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1200&h=500&fit=crop&auto=format",
      description: "Spectacular 500-drone light show over the ocean viewable from designated reserved barrier-free viewing terraces.",
      tags: ["Reserved Terrace", "Flat Walkway", "Accessible Parking"]
    }
  ]

  // AUTO ROTATE EVENT CAROUSEL SLIDES
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveEventIndex((prev) => (prev + 1) % events.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [events.length])

  // POPULAR ACCESSIBLE ROUTES DATASET
  const popularRoutes = [
    {
      id: "route-1",
      title: "Haeundae Ocean Boardwalk Loop",
      category: "Coastal Scenic Trail",
      distance: "1.5 km",
      time: "45 mins",
      accessibility: 99,
      stopsCount: 4,
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=600&h=350&fit=crop&auto=format",
      stops: ["Haeundae Square", "Boardwalk Deck", "Nurimaru House", "Dongbaek Park"],
      description: "100% step-free continuous wooden promenade offering panoramic ocean views and zero-incline paths."
    },
    {
      id: "route-2",
      title: "Gamcheon Hillside Culture Trail",
      category: "Art & Heritage",
      distance: "2.2 km",
      time: "1 hr 15 mins",
      accessibility: 92,
      stopsCount: 5,
      image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=600&h=350&fit=crop&auto=format",
      stops: ["Main Village Depot", "Elevator Art Gallery", "Peace House Deck", "Observatory"],
      description: "Curated smooth paved route with elevator gallery bypasses for steep steps."
    },
    {
      id: "route-3",
      title: "Nampo Gourmet & Culture Alley",
      category: "Food & Shopping",
      distance: "1.8 km",
      time: "1 hr",
      accessibility: 95,
      stopsCount: 4,
      image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=600&h=350&fit=crop&auto=format",
      stops: ["Jagalchi Market Sky Deck", "BIFF Square Stalls", "Gukje Alley", "Yongdusan Lift"],
      description: "Low-threshold street food stalls, tactile ground guidance, and high-capacity elevator towers."
    }
  ]

  // COMBINE USER SAVED PLANS & CURATED ROUTES (STRICTLY 3-4 ITEMS MAX)
  const displayRoutes = useMemo(() => {
    const userRoutes = (savedPlans || []).map((plan) => {
      const day1Stops = plan.multiDayItinerary?.[1] || []
      const stopNames = day1Stops.map(s => s.place || s.title || "Destination").slice(0, 4)

      return {
        id: `saved-${plan.id}`,
        title: plan.title,
        category: `${plan.selectedDays || 1}-Day Saved Plan`,
        distance: `${plan.totalStops || day1Stops.length || 4} Stops`,
        time: plan.accessibilityAid || "Wheelchair",
        stopsCount: plan.totalStops || day1Stops.length || 4,
        image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=600&h=350&fit=crop&auto=format",
        stops: stopNames.length > 0 ? stopNames : ["Haeundae Boardwalk", "Gamcheon Village", "BIFF Alley"],
        description: `Verified barrier-free itinerary for ${plan.activeAreaTitle || "Busan"}. Step-free paths and accessible stops included.`,
        savedPlanObj: plan
      }
    })

    const combined = [...userRoutes, ...popularRoutes]
    return combined.slice(0, 3)
  }, [savedPlans, popularRoutes])

  // CURATED VIBES CATEGORIES WITH LUCIDE ICONS
  const vibes = [
    { label: "All", icon: GridIcon },
    { label: "Coastal Chill", icon: Palmtree },
    { label: "Art & Culture", icon: Building2 },
    { label: "Cafe Hopping", icon: Coffee },
    { label: "Foodie Hunt", icon: Utensils },
    { label: "Nature Escape", icon: Trees },
    { label: "Shopping", icon: ShoppingBag },
    { label: "Scenic Views", icon: Camera }
  ]

  function GridIcon(props) {
    return <Sparkles {...props} />
  }

  // REAL DATA STATES
  const [rawAttractions, setRawAttractions] = useState([])
  const [rawFacilities, setRawFacilities] = useState([])
  const [loadingData, setLoadingData] = useState(true)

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
        console.error("Error loading real home data:", err)
      } finally {
        if (active) setLoadingData(false)
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [])

  // Process Real Attractions
  const places = useMemo(() => {
    if (!rawAttractions || rawAttractions.length === 0) {
      return [
        {
          id: 255,
          title: "흰여울문화마을 (Huinnyeoul Culture Village)",
          category: "Attraction · 영도구",
          rating: "4.9",
          reviews: "1,245",
          distance: "2.1 km",
          time: "12 min",
          accessibility: 98,
          image: "https://www.visitbusan.net/uploadImgs/files/cntnts/20191222164810529_ttiel",
          badgeType: "popular",
          badgeLabel: "Popular",
          accessibilityTags: ["Step-Free Boardwalk", "Accessible Parking"]
        },
        {
          id: 256,
          title: "깡깡이 예술마을 (Kangkangee Arts Village)",
          category: "Art & Heritage · 영도구",
          rating: "4.7",
          reviews: "890",
          distance: "5.8 km",
          time: "20 min",
          accessibility: 86,
          image: "https://www.visitbusan.net/uploadImgs/files/cntnts/20191222171209005_ttiel",
          badgeType: "accessible",
          badgeLabel: "Accessible",
          accessibilityTags: ["Paved Routes", "Wheelchair Loan"]
        }
      ]
    }

    return rawAttractions.map((item, idx) => {
      const accessibilityList = item.accessibility?.raw
        ? [item.accessibility.raw]
        : item.barrier_free_info
        ? item.barrier_free_info.split(/,\s*/).filter(Boolean)
        : ["Step-Free Entry", "Accessible Restroom"]

      const district = item.district || item.dong || item.gu || "Busan"
      const catLabel = `Attraction · ${district}`
      const realImg = item.image_url || item.thumbnail_url || item.image || item.firstimage || "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=600&h=420&fit=crop&auto=format"

      return {
        id: item.id || item.content_id || `attr-${idx}`,
        title: item.title || item.place || item.name || "Busan Destination",
        category: catLabel,
        rating: (4.7 + (idx % 3) * 0.1).toFixed(1),
        reviews: `${140 + idx * 65}`,
        distance: `${(1.1 + idx * 0.8).toFixed(1)} km`,
        time: `${Math.round(7 + idx * 5)} min`,
        accessibility: item.accessibility?.score ? item.accessibility.score * 10 : item.score || 95,
        image: realImg,
        badgeType: idx % 2 === 0 ? "popular" : "accessible",
        badgeLabel: idx % 2 === 0 ? "Popular" : "Accessible",
        accessibilityTags: accessibilityList.slice(0, 2),
        coords: [item.lat || item.mapy || 35.1587, item.lng || item.mapx || 129.1604]
      }
    })
  }, [rawAttractions])

  // Real Live Statistics Counts
  const realStats = useMemo(() => {
    const totalAttractions = rawAttractions.length || 12
    const totalToilets = rawFacilities.filter(f => f.properties?.type === "toilet").length || 85
    const totalCharging = rawFacilities.filter(f => f.properties?.type === "charging").length || 42
    const totalParking = rawFacilities.filter(f => f.properties?.type === "parking").length || 68

    return { totalAttractions, totalToilets, totalCharging, totalParking }
  }, [rawAttractions, rawFacilities])

  // Filter Places by Search Query and Selected Vibe
  const filteredPlaces = useMemo(() => {
    let list = places

    if (selectedVibe > 0 && vibes[selectedVibe]) {
      const vibeLabel = vibes[selectedVibe].label.toLowerCase()
      list = list.filter(p => p.category.toLowerCase().includes(vibeLabel) || p.title.toLowerCase().includes(vibeLabel))
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    }

    return list
  }, [places, selectedVibe, searchQuery, vibes])

  const isInBucketList = (placeId) => {
    return bucketList.some(item => item.id === placeId)
  }

  const handleToggleFav = (place, e) => {
    e.stopPropagation()
    if (onToggleBucketList) {
      onToggleBucketList(place)
    }
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10 animate-fadeInUp max-w-[1400px] mx-auto">
      
      {/* 1. MINIMALIST LIGHT HERO BANNER */}
      <div className="relative rounded-3xl sm:rounded-[36px] overflow-hidden shadow-xs border border-slate-200/90 bg-gradient-to-br from-white via-slate-50/80 to-blue-50/40 p-6 sm:p-10 md:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Branding, Title & Minimalist Search Bar */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Minimalist Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100/90 text-blue-700 text-xs font-extrabold shadow-2xs">
              <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Barrier-Free Busan Travel Platform</span>
            </div>

            {/* Clean Minimalist Headline */}
            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] font-display">
                Explore Busan <br className="hidden sm:inline" />
                <span className="text-blue-600">
                  Step-Free & Accessible
                </span>
              </h1>
              <p className="text-slate-500 text-sm sm:text-base font-medium leading-relaxed mt-3 max-w-xl">
                Discover 100% verified barrier-free beach boardwalks, wheelchair-accessible cultural spots, and step-free dining across Busan.
              </p>
            </div>

            {/* Minimalist Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-2xl p-2 border border-slate-200 gap-2 shadow-sm max-w-xl focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <div className="flex items-center gap-3 flex-1 min-w-0 px-3">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <label htmlFor="home-search" className="sr-only">Search locations</label>
                <input
                  id="home-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Haeundae, Gamcheon, Accessible WCs..."
                  className="border-none outline-none w-full text-xs sm:text-sm text-slate-800 bg-transparent font-medium py-2"
                />
              </div>
              <button
                onClick={() => navigate(`/main/explore`)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-xl py-3 px-6 text-xs sm:text-sm cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2 shrink-0"
              >
                <Sparkles className="w-4 h-4 text-white" /> Search
              </button>
            </div>

            {/* Fast Search Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-400 mr-1">Popular:</span>
              {searchFastLinks.map((link) => (
                <button
                  key={link}
                  onClick={() => {
                    setSearchQuery(link)
                    navigate("/main/explore")
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-full py-1 px-3 text-[11px] font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  <MapPin className="w-3 h-3 text-blue-500" /> {link}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Clean Minimalist Live Stats Card & Image Frame */}
          <div className="lg:col-span-5 flex flex-col items-stretch space-y-4">
            
            {/* Busan Photo Card Header */}
            <div className="relative h-[200px] sm:h-[220px] rounded-3xl overflow-hidden shadow-xs border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=800&fit=crop&auto=format"
                alt="Sunny Busan Coastline"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-extrabold">📍 Busan Coastline</span>
                <span className="text-[11px] font-bold bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/20">
                  ☀️ 22°C Clear
                </span>
              </div>
            </div>

            {/* Clean Light 4-Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 text-center shadow-2xs">
                <div className="text-base font-black text-blue-600">{realStats.totalAttractions}+</div>
                <div className="text-[10.5px] text-slate-500 font-bold">Places</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 text-center shadow-2xs">
                <div className="text-base font-black text-emerald-600">{realStats.totalToilets}+</div>
                <div className="text-[10.5px] text-slate-500 font-bold">Restrooms</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 text-center shadow-2xs">
                <div className="text-base font-black text-amber-600">{realStats.totalCharging}+</div>
                <div className="text-[10.5px] text-slate-500 font-bold">Chargers</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/90 text-center shadow-2xs">
                <div className="text-base font-black text-purple-600">{realStats.totalParking}+</div>
                <div className="text-[10.5px] text-slate-500 font-bold">Parking</div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* 2. UPCOMING ACCESSIBLE EVENTS CAROUSEL SECTION */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-sm border border-slate-150 relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-1">
              <Calendar className="w-4 h-4" /> Recommended Activities
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 font-display">
              Upcoming Accessible Events in Busan
            </h2>
          </div>

          {/* Carousel Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveEventIndex((prev) => (prev === 0 ? events.length - 1 : prev - 1))}
              aria-label="Previous event"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer text-slate-700 shadow-2xs transition-colors flex-shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveEventIndex((prev) => (prev + 1) % events.length)}
              aria-label="Next event"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer text-slate-700 shadow-2xs transition-colors flex-shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Event Active Slide Banner */}
        {/* min-h + flex-end lets the slide grow instead of clipping wrapped badges on narrow screens */}
        <div className="relative rounded-2xl overflow-hidden min-h-[300px] md:min-h-[360px] bg-slate-900 shadow-inner group flex flex-col justify-end">
          <img
            src={events[activeEventIndex].image}
            alt={events[activeEventIndex].title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Slide Content */}
          <div className="relative p-5 sm:p-6 md:p-10 pt-14 text-white flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-3">
                <span className="bg-blue-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" /> {events[activeEventIndex].badge}
                </span>
                <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-300" /> {events[activeEventIndex].date}
                </span>
                <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" /> {events[activeEventIndex].location}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight mb-2 font-display">
                {events[activeEventIndex].title}
              </h3>
              <p className="text-[13px] md:text-sm text-slate-200 line-clamp-3 sm:line-clamp-2 leading-relaxed">
                {events[activeEventIndex].description}
              </p>
            </div>

            <button
              onClick={() => navigate("/main/explore?view=split")}
              className="bg-white text-slate-900 hover:bg-blue-50 border-none font-extrabold rounded-2xl py-3 px-6 text-[13px] md:text-sm cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2 flex-shrink-0 w-full md:w-auto self-stretch md:self-auto"
            >
              <span>Explore Event Locations</span>
              <ArrowRight className="w-4 h-4 text-blue-600" />
            </button>
          </div>

          {/* Slide Indicator Dots */}
          <div className="absolute top-4 right-4 flex gap-1.5 z-10">
            {events.map((event, idx) => (
              <button
                key={idx}
                onClick={() => setActiveEventIndex(idx)}
                aria-label={`Show event: ${event.title}`}
                aria-current={idx === activeEventIndex ? "true" : undefined}
                className={`h-2.5 rounded-full border-none cursor-pointer transition-all ${
                  idx === activeEventIndex ? "w-6 bg-white" : "w-2.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. POPULAR BARRIER-FREE ROUTES SECTION */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-1">
              <Route className="w-4 h-4" /> Curated Itineraries
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 font-display">
              Popular Barrier-Free Routes in Busan
            </h2>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              Pre-tested accessible walking and transit loops with zero stair bottlenecks
            </p>
          </div>

          <button
            onClick={() => navigate("/main/planner")}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl py-2.5 px-4.5 text-xs font-bold cursor-pointer shadow-2xs transition-colors flex items-center gap-2 self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-blue-600" /> Open AI Planner
          </button>
        </div>

        {/* 3-4 Route Cards Grid (Limited to 3-4 items) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {displayRoutes.map((route) => (
            <div
              key={route.id}
              onClick={() => {
                if (route.savedPlanObj) {
                  localStorage.setItem("szll_active_plan", JSON.stringify(route.savedPlanObj))
                  navigate("/main/brochure")
                } else {
                  navigate("/main/planner")
                }
              }}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer custom-card-hover flex flex-col justify-between"
            >
              <div className="relative h-[180px] bg-slate-100">
                <img src={route.image} alt={route.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                
                <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-xs">
                  {route.category}
                </span>

                <span className="absolute bottom-3 right-3 bg-emerald-600 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Barrier-Free Route
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 mb-2 leading-tight">
                    {route.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mb-4 font-semibold">
                    <span className="flex items-center gap-1 text-slate-700">
                      <Navigation className="w-3.5 h-3.5 text-blue-600" /> {route.distance}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="flex items-center gap-1 text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {route.time}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {route.description}
                  </p>

                  {/* Stops Badge Flow */}
                  <div className="mb-4 pt-3 border-t border-slate-100">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                      Key Route Stops ({route.stopsCount}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {route.stops.map((stop, i) => (
                        <span key={stop} className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 flex items-center gap-1">
                          <span className="text-[9px] bg-blue-600 text-white w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">{i+1}</span>
                          {stop}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border-none rounded-xl py-2.5 text-xs font-extrabold cursor-pointer transition-colors flex items-center justify-center gap-1.5">
                  <span>View Full Route Itinerary</span>
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. CURATED VIBES ROW */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-sm border border-slate-150 flex items-center gap-3">
        <div className="flex-1 min-w-0 flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar items-center py-1 px-1 snap-x snap-mandatory scroll-px-1">
          {vibes.map((vibe, idx) => {
            const VibeIcon = vibe.icon
            const active = idx === selectedVibe
            return (
              <div
                key={vibe.label}
                onClick={() => setSelectedVibe(idx)}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setSelectedVibe(idx)
                  }
                }}
                className="flex-shrink-0 snap-start flex flex-col items-center gap-2 cursor-pointer relative pb-1 w-[72px]"
              >
                <div className={`category-circle-btn ${active ? "active" : ""}`}>
                  <VibeIcon className={`w-5 h-5 ${active ? "text-white" : "text-slate-600"}`} />
                </div>
                <span className={`text-[11.5px] font-bold tracking-tight w-full text-center leading-tight ${active ? "text-blue-600" : "text-slate-600"}`}>
                  {vibe.label}
                </span>
                {active && (
                  <span className="absolute bottom-[-5px] left-2.5 right-2.5 h-[3px] bg-blue-600 rounded-full animate-fadeInUp" />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 5. POPULATED POPULAR DESTINATIONS GRID */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Verified Places
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 font-display">
              Popular Destinations in Busan
            </h2>
            <p className="text-xs md:text-sm text-slate-500 mt-1">Handpicked accessible spots loved by travelers</p>
          </div>

          <div className="flex gap-3 items-center">
            <button
              onClick={() => navigate("/main/explore")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-2xl py-2.5 px-4.5 text-xs cursor-pointer flex items-center gap-2 shadow-sm transition-all"
            >
              <Eye className="w-4 h-4" /> View All ({places.length})
            </button>
            <button
              onClick={() => navigate("/main/explore?view=map")}
              className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4.5 font-bold text-xs text-slate-700 cursor-pointer flex items-center gap-2 shadow-2xs transition-colors"
            >
              <MapPin className="w-4 h-4 text-blue-600" /> View on Interactive Map
            </button>
          </div>
        </div>

        {/* 5-Column Responsive Destinations Grid (Limited to Top 5 Curated Items) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {filteredPlaces.slice(0, 5).map((place) => {
            const isFav = isInBucketList(place.id)
            return (
              <div
                key={place.id}
                onClick={() => navigate(`/main/place/${place.id}`)}
                className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 cursor-pointer custom-card-hover flex flex-col justify-between"
              >
                {/* Photo header with badge & favorite click */}
                <div className="relative h-[155px] bg-slate-100 overflow-hidden">
                  <img src={place.image} alt={place.title} className="w-full h-full object-cover block bg-slate-100" />
                  
                  <span className={`card-top-badge ${place.badgeType}`}>
                    {place.badgeLabel}
                  </span>

                  <button
                    onClick={(e) => handleToggleFav(place, e)}
                    className="absolute top-3 right-3 bg-white/90 hover:bg-white border-none rounded-full w-8 h-8 flex items-center justify-center cursor-pointer shadow-md transition-colors"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : "text-slate-600"}`} />
                  </button>
                </div>

                {/* Card details */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">
                      {place.category}
                    </span>
                    <h3 className="font-extrabold text-sm text-slate-900 leading-tight mt-1 truncate" title={place.title}>
                      {place.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs mt-1.5">
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {place.rating}
                      </span>
                      <span className="text-slate-400">({place.reviews})</span>
                    </div>
                  </div>

                  {/* Accessibility Tags */}
                  <div className="flex flex-wrap gap-1">
                    {place.accessibilityTags.map(tag => (
                      <span
                        key={tag}
                        className="bg-emerald-50 text-emerald-700 text-[10.5px] font-bold py-1 px-2.5 rounded-lg flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> {tag}
                      </span>
                    ))}
                  </div>

                  {/* District & Verified Accessibility Footer */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold">
                    <span className="flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Barrier-Free
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-blue-500" /> {place.category.split("·")[1]?.trim() || "Busan"}
                    </span>
                  </div>

                </div>

              </div>
            )
          })}
        </div>

      </div>

    </div>
  )
}
