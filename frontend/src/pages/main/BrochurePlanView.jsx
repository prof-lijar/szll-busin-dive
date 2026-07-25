import React, { useState, useMemo } from "react"
import { useRouter } from "../../components/router/Router"
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Edit3,
  Printer,
  Share2,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Navigation,
  ChevronRight,
  BadgeCheck,
  Compass,
  ExternalLink
} from "lucide-react"
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

// Custom Numbered Map Marker Icon Generator
const createNumberedIcon = (number, isMainAnchor = false) => {
  const color = isMainAnchor ? "#1A6FEB" : "#059669"
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50" width="36" height="45">
      <path d="M20 0 C9 0 0 9 0 20 C0 32 20 50 20 50 C20 50 40 32 40 20 C40 9 31 0 20 0 Z" fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="20" cy="19" r="12" fill="#FFFFFF"/>
      <text x="20" y="24" font-size="14" font-weight="900" text-anchor="middle" fill="${color}">${number}</text>
    </svg>
  `
  return L.divIcon({
    html: svg,
    className: "custom-leaflet-marker",
    iconSize: [36, 45],
    iconAnchor: [18, 45],
    popupAnchor: [0, -42]
  })
}

function calculateBrochureTransportNote(currCoords, nextCoords, isLastStop, dayNum) {
  if (isLastStop || !nextCoords) {
    return `Day ${dayNum} Barrier-Free Itinerary Complete`
  }

  if (!currCoords || !nextCoords || !Array.isArray(currCoords) || !Array.isArray(nextCoords)) {
    return "10 min accessible transit to next stop"
  }

  const lat1 = currCoords[0]
  const lon1 = currCoords[1]
  const lat2 = nextCoords[0]
  const lon2 = nextCoords[1]
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distKm = R * c
  const distLabel = distKm < 1.0 ? `${Math.round(distKm * 1000)}m` : `${distKm.toFixed(1)}km`

  if (distKm < 0.8) {
    const mins = Math.max(3, Math.round(distKm * 12 + 3))
    return `${mins} min step-free walk / roll (${distLabel}) to next stop`
  } else if (distKm <= 3.0) {
    const mins = Math.max(7, Math.round(distKm * 4.5 + 5))
    return `${mins} min low-floor bus / taxi (${distLabel}) to next stop`
  } else {
    const mins = Math.max(14, Math.round(distKm * 2.2 + 8))
    return `${mins} min accessible transit / taxi (${distLabel}) to next stop`
  }
}

export default function BrochurePlanView({ activeSavedPlan, themeColor, onEditPlan }) {
  const { navigate } = useRouter()
  const [activeDayTab, setActiveDayTab] = useState(1)

  // Robust plan resolution: prop -> szll_active_plan -> szll_saved_plans[0] -> default fallback
  const plan = useMemo(() => {
    if (activeSavedPlan && activeSavedPlan.multiDayItinerary) return activeSavedPlan

    try {
      const activeSaved = localStorage.getItem("szll_active_plan")
      if (activeSaved) {
        const parsed = JSON.parse(activeSaved)
        if (parsed && parsed.multiDayItinerary) return parsed
      }

      const savedList = localStorage.getItem("szll_saved_plans")
      if (savedList) {
        const parsedList = JSON.parse(savedList)
        if (Array.isArray(parsedList) && parsedList.length > 0 && parsedList[0]?.multiDayItinerary) {
          return parsedList[0]
        }
      }
    } catch (e) {
      console.error(e)
    }

    return {
      id: 101,
      title: "2-Day Haeundae & Songjeong Barrier-Free Itinerary",
      dateSaved: "Jul 26, 03:30 AM",
      selectedDays: 2,
      activeAreaTitle: "Haeundae & Songjeong",
      accessibilityAid: "Wheelchair",
      multiDayItinerary: {
        1: [
          {
            id: 101,
            duration: "1–2 hrs",
            place: "Haeundae Beach Boardwalk",
            categoryLabel: "Bucket List Spot",
            categoryType: "Attraction",
            color: "#1A6FEB",
            isMainAnchor: true,
            coords: [35.1587, 129.1604],
            checks: ["100% 주출입구 단차 없음", "장애인 전용 화장실", "해변 휠체어 대여소"],
            transport: "10 min transit to next stop"
          },
          {
            id: 102,
            duration: "2–3 hrs",
            place: "Gamcheon Culture Village",
            categoryLabel: "Bucket List Spot",
            categoryType: "Culture",
            color: "#059669",
            isMainAnchor: false,
            coords: [35.0975, 129.0106],
            checks: ["장애인 엘리베이터 타워", "점자 안내판", "평지 보행로"],
            transport: "Day 1 Complete"
          }
        ]
      }
    }
  }, [activeSavedPlan])

  const selectedDays = plan.selectedDays || 1
  const activeDayStops = plan.multiDayItinerary?.[activeDayTab] || plan.multiDayItinerary?.[1] || []
  const routePolylineCoords = activeDayStops.map(s => s.coords).filter(Boolean)

  const mapCenter = routePolylineCoords.length > 0
    ? routePolylineCoords[0]
    : [35.1587, 129.1604]

  const handleEditClick = () => {
    if (onEditPlan) {
      onEditPlan(plan)
    }
    navigate("/main/planner")
  }

  return (
    <div className="pb-24 md:pb-12 max-w-[1280px] mx-auto min-h-screen animate-fadeIn font-sans">
      
      {/* TOP NAVIGATION BACK BUTTON */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <button
          onClick={() => navigate("/main/planner")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-extrabold text-xs hover:bg-slate-100 transition-colors shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" /> Back to Planner
        </button>

        {/* TOP BROCHURE EDIT CTA BUTTON */}
        <button
          onClick={handleEditClick}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-md shadow-blue-200 cursor-pointer hover:scale-102"
        >
          <Edit3 className="w-4 h-4" /> Edit Itinerary Parameters & Stops
        </button>
      </div>

      {/* STUNNING HERO COVER BROCHURE BANNER */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-800 to-teal-700 text-white p-6 sm:p-10 md:p-12 shadow-xl mb-8 border border-blue-600/30">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-80 h-80 bg-teal-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl">
            
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="bg-white/20 backdrop-blur-md text-white px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border border-white/20">
                Official Travel Brochure
              </span>
              <span className="bg-emerald-500/90 text-white px-3.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                <BadgeCheck className="w-4 h-4" /> Verified Barrier-Free
              </span>
              <span className="bg-white/10 backdrop-blur-md text-slate-200 px-3 py-1 rounded-full text-xs font-medium">
                Saved: {plan.dateSaved}
              </span>
            </div>

            <h1 className="font-extrabold text-2xl sm:text-4xl md:text-5xl tracking-tight leading-tight font-display text-white mb-3">
              {plan.title}
            </h1>

            <p className="text-sm sm:text-base text-blue-100 font-medium max-w-2xl leading-relaxed">
              Curated barrier-free travel plan for <span className="font-extrabold text-white">{plan.activeAreaTitle}</span>. 
              Designed for smooth <span className="font-extrabold text-white">{plan.accessibilityAid || "Wheelchair"}</span> navigation with step-free paths & accessible facilities.
            </p>

            <div className="flex flex-wrap gap-4 mt-6 text-xs sm:text-sm font-bold text-white/90">
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-xs border border-white/10">
                <Calendar className="w-4 h-4 text-teal-300" />
                <span>{selectedDays} Days Planned</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-xs border border-white/10">
                <MapPin className="w-4 h-4 text-amber-300" />
                <span>{plan.totalStops || activeDayStops.length} Visited Destinations</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-xs border border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>100% Ramp & Elevator Audit</span>
              </div>
            </div>

          </div>

          {/* RIGHT ACTION BUTTONS */}
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={handleEditClick}
              className="bg-white text-blue-900 hover:bg-blue-50 border-none font-extrabold px-5 py-3 rounded-2xl text-xs sm:text-sm cursor-pointer shadow-lg transition-all flex items-center gap-2 hover:scale-102"
            >
              <Edit3 className="w-4 h-4 text-blue-700" /> Edit Plan
            </button>
          </div>
        </div>
      </div>

      {/* DAY TAB SWITCHER */}
      <div className="flex gap-2.5 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs mb-8 overflow-x-auto no-scrollbar">
        {Array.from({ length: selectedDays }, (_, i) => i + 1).map((dayNum) => (
          <button
            key={dayNum}
            onClick={() => setActiveDayTab(dayNum)}
            className={`flex-1 min-w-[140px] py-3 px-5 rounded-xl border-none font-extrabold text-xs md:text-sm cursor-pointer transition-all flex items-center justify-center gap-2 ${
              activeDayTab === dayNum
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Calendar className="w-4 h-4" /> Day {dayNum} Itinerary
          </button>
        ))}
      </div>

      {/* MAIN BROCHURE CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: VISUAL DAY ITINERARY BROCHURE STOPS */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-extrabold text-xl text-slate-900 flex items-center gap-2 font-display">
              <Sparkles className="w-5 h-5 text-blue-600" /> Day {activeDayTab} Schedule & Accessibility
            </h3>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {activeDayStops.length} Verified Locations
            </span>
          </div>

          {activeDayStops.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-white rounded-3xl border border-slate-200">
              No stops scheduled for Day {activeDayTab}.
            </div>
          ) : (
            activeDayStops.map((stop, index) => {
              const nextStop = activeDayStops[index + 1]
              const realTransportNote = calculateBrochureTransportNote(
                stop.coords,
                nextStop?.coords,
                index === activeDayStops.length - 1,
                activeDayTab
              )

              return (
                <div
                  key={stop.id}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 transition-all hover:shadow-md relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-2xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-sm shrink-0">
                        {index + 1}
                      </span>
                      <div>
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 mb-1">
                          {stop.categoryLabel || "Attraction"}
                        </span>
                        <h4 className="font-extrabold text-lg md:text-xl text-slate-900 leading-tight">
                          {stop.place}
                        </h4>
                      </div>
                    </div>

                    {/* TOP RIGHT CORNER NAVER & KAKAO MAP DIRECT NAVIGATION LINKS */}
                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      <a
                        href={`https://map.naver.com/v5/search/${encodeURIComponent(stop.place)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 text-[11px] font-extrabold flex items-center gap-1 transition-all no-underline shadow-2xs hover:scale-102"
                        title="Open location in Naver Map"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" /> Naver Map <ExternalLink className="w-3 h-3 text-emerald-600 shrink-0" />
                      </a>
                      <a
                        href={stop.coords ? `https://map.kakao.com/link/map/${encodeURIComponent(stop.place)},${stop.coords[0]},${stop.coords[1]}` : `https://map.kakao.com/link/search/${encodeURIComponent(stop.place)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-[11px] font-extrabold flex items-center gap-1 transition-all no-underline shadow-2xs hover:scale-102"
                        title="Open location in Kakao Map"
                      >
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" /> Kakao Map <ExternalLink className="w-3 h-3 text-amber-600 shrink-0" />
                      </a>
                    </div>
                  </div>

                  {/* DURATION BADGE */}
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-600 mb-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="flex items-center gap-1.5 text-slate-900 font-extrabold">
                      <Clock className="w-4 h-4 text-blue-600 shrink-0" /> Duration: {stop.duration || "1–2 hrs"}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-emerald-700 font-extrabold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" /> Verified Accessible
                    </span>
                  </div>

                  {/* ACCESSIBILITY CHECKLIST GRID CHIPS */}
                  <div className="flex flex-wrap gap-2 mb-4">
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

                  {/* REAL CALCULATED TRANSPORT NOTE */}
                  <div className="text-xs text-slate-600 font-bold pt-3 border-t border-slate-100 flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{realTransportNote}</span>
                  </div>
                </div>
              )
            })
          )}

          {/* EDIT BUTTON CTA AT BOTTOM OF STOPS LIST */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-6 text-center flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
            <div className="text-left">
              <h4 className="font-extrabold text-base text-slate-900">Want to modify or reorder these stops?</h4>
              <p className="text-xs text-slate-500 mt-0.5">Jump directly into interactive edit mode to add places or customize timing.</p>
            </div>
            <button
              onClick={handleEditClick}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-3 rounded-2xl text-xs cursor-pointer shadow-md shadow-blue-200 transition-all shrink-0 flex items-center gap-2 hover:scale-102 border-none"
            >
              <Edit3 className="w-4 h-4" /> Edit Itinerary Now
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE LEAFLET ROUTE MAP & SUMMARY */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 sticky top-24">
            <h3 className="font-extrabold text-base text-slate-900 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <MapPin className="w-4.5 h-4.5 text-blue-600" /> Day {activeDayTab} Route Map
              </span>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                Interactive
              </span>
            </h3>

            <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 shadow-xs z-10 relative">
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ width: "100%", height: "100%" }}
                scrollWheelZoom={false}
              >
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

            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center font-semibold">
              <span>📍 {activeDayStops.length} stops mapped</span>
              <button
                onClick={handleEditClick}
                className="text-blue-600 hover:text-blue-700 font-extrabold border-none bg-transparent cursor-pointer flex items-center gap-1"
              >
                Edit Parameters <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}
