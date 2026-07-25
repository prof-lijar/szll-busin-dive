import { useState, useMemo } from "react"
import { useRouter, useParams } from "../../components/router/Router"
import {
  BackArrowIcon,
  HeartIcon,
  StarIcon,
  EntranceIcon,
  ElevatorIcon,
  ParkingIcon,
  TransitIcon
} from "./Icons"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import L from "leaflet"

// Custom leafet icon for exact place location
const pinIcon = L.divIcon({
  className: "custom-leaflet-marker",
  html: `<div class="leaflet-marker-number main-anchor">📍</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18]
})

export default function DetailView({ places, themeColor, bucketList = [], onToggleBucketList }) {
  const { navigate } = useRouter()
  const params = useParams("/main/place/:id")
  const placeId = parseInt(params.id || "1")

  // Find place
  const place = places.find(p => p.id === placeId) || places[0]
  const [favorite, setFavorite] = useState(false)
  
  // TRANSIT TAB STATE
  const [transitTab, setTransitTab] = useState("subway")
  
  // IMAGE GALLERY CAROUSEL STATE
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  // 3 Mock images per place for demonstration
  const placeImages = useMemo(() => [
    place.image,
    "https://images.unsplash.com/photo-1709320857311-b2d3c8ed666d?w=800&h=520&fit=crop&auto=format",
    "https://images.unsplash.com/photo-1708957472625-53d23195e40a?w=800&h=520&fit=crop&auto=format"
  ], [place.image])

  // Global Bucket list check
  const isStashed = bucketList.some(p => p.id === place.id)

  const getScoreInfo = (score) => {
    if (score >= 95) return { color: themeColor.green, text: "Fully Accessible" }
    if (score >= 80) return { color: themeColor.blue, text: "Mostly Accessible" }
    return { color: themeColor.gold, text: "Partially Accessible" }
  }

  const { color: scoreColor, text: scoreText } = getScoreInfo(place.accessibility)

  const accessibilityDetails = [
    { icon: <EntranceIcon className="w-5 h-5" />, label: "Entrance", detail: place.entranceDetail || "Step-free automatic sliding doors, min 90cm width" },
    { icon: <ElevatorIcon className="w-5 h-5" />, label: "Elevator", detail: place.elevatorDetail || "Available to all levels, large cab with audio prompts" },
    { icon: <TransitIcon className="w-5 h-5" />, label: "Restroom", detail: place.restroomDetail || "Fully accessible restroom on ground floor" },
    { icon: <ParkingIcon className="w-5 h-5" />, label: "Parking", detail: place.parkingDetail || "4 accessible bays with drop-off zone at entrance" }
  ]

  // Dynamic Transit Directions
  const transitDirections = {
    subway: {
      title: "🚇 Subway Route Guide",
      steps: [
        `Take Metro Line 2 to Haeundae Station (Elevator accessible at platform).`,
        `Locate Exit 3 Elevator lift near the ticket gates to exit station level.`,
        `Upon exiting, proceed straight for 150m along the paved flat sidewalk.`,
        `Cross the tactile crosswalk. The step-free main boardwalk entrance is directly ahead.`
      ],
      note: "Total subway transit walk: 4 minutes. Average slope: 0.8% (Very Flat)."
    },
    bus: {
      title: "🚌 Low-Floor Bus Route Guide",
      steps: [
        `Board Low-floor Bus 1003 or 139 (equipped with electronic wheelchair boarding ramp).`,
        `Alight at Haeundae Beach / Aquarium Bus Stop.`,
        `Follow the tactile guide path for 50m to the beach entrance square.`,
        `Boardwalk ramp entry is situated adjacent to the main public information pavilion.`
      ],
      note: "Low-floor buses run every 12 mins. Step-free walking: 2 minutes."
    }
  }

  return (
    <div className="pb-24 md:pb-10 p-4 md:p-8 animate-fadeInUp min-h-screen">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate("/main/explore")}
          className="bg-white hover:bg-gray-50 border border-gray-200 rounded-full px-4 py-2 flex items-center gap-2 text-xs font-bold text-gray-800 cursor-pointer shadow-sm transition-colors"
        >
          <BackArrowIcon /> Back to Explore
        </button>

        <button
          onClick={() => setFavorite(!favorite)}
          className="bg-white hover:bg-gray-50 border border-gray-200 rounded-full w-10 h-10 flex items-center justify-center cursor-pointer shadow-sm transition-colors"
        >
          <HeartIcon filled={favorite} />
        </button>
      </div>

      {/* DUAL COLUMN RESPONSIVE GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Image Gallery Slider, Leaflet Map, Bucket List Action */}
        <div className="md:col-span-6 lg:col-span-5 flex flex-col gap-6">
          
          {/* Multiple Image Gallery Carousel */}
          <div className="relative h-[280px] md:h-[350px] w-full bg-slate-100 rounded-3xl overflow-hidden shadow-md group">
            {placeImages.map((imgUrl, idx) => (
              <div
                key={idx}
                className="absolute inset-0 transition-opacity duration-500"
                style={{ opacity: idx === activeImageIdx ? 1 : 0 }}
              >
                <img src={imgUrl} alt={place.title} className="w-full h-full object-cover" />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            
            {/* Overlay Info */}
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span
                className="text-xs font-bold py-1 px-3 rounded-full inline-flex items-center gap-1 shadow"
                style={{ backgroundColor: scoreColor, color: "white" }}
              >
                ♿ {scoreText}
              </span>
              <div className="text-xl md:text-2xl font-extrabold mt-1.5 leading-tight text-white drop-shadow-md">
                {place.title}
              </div>
              <div className="flex gap-3 items-center mt-1 text-xs text-white/90">
                <span className="flex items-center gap-1 font-bold text-amber-500">
                  <StarIcon /> {place.rating}
                </span>
                <span>·</span>
                <span>{place.distance}</span>
                <span>·</span>
                <span>{place.time} mins away</span>
              </div>
            </div>

            {/* Gallery Indicator Dots */}
            <div className="absolute top-4 right-4 flex gap-1.5 bg-black/35 py-1.5 px-3 rounded-full backdrop-blur-md">
              {placeImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`gallery-dot ${idx === activeImageIdx ? "active" : ""}`}
                ></button>
              ))}
            </div>
          </div>

          {/* Real Leaflet Map Location Card */}
          <div className="bg-white rounded-3xl p-4.5 shadow-sm border border-gray-100">
            <div className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1">
              📍 Destination Location Coordinates
            </div>
            
            <div className="h-[200px] rounded-2xl overflow-hidden border border-gray-200 relative shadow-inner">
              <MapContainer
                center={place.coords || [35.1587, 129.1604]}
                zoom={14}
                scrollWheelZoom={false}
                className="w-full h-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={place.coords || [35.1587, 129.1604]} icon={pinIcon}>
                  <Popup>
                    <div className="p-0.5 font-bold text-xs text-gray-900">{place.title}</div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>

          {/* Quick Bucket List Cart Trigger & Navigation Action */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-sm text-gray-800">Accessibility compatibility</span>
              <span className="font-extrabold text-base" style={{ color: place.accessibility >= 95 ? themeColor.green : themeColor.blue }}>
                {place.accessibility}% Score
              </span>
            </div>

            {/* BUCKET LIST SHOPPING CART TOGGLE BUTTON */}
            <button
              onClick={() => onToggleBucketList(place)}
              className="w-full border-none rounded-2xl py-3.5 font-extrabold text-sm cursor-pointer shadow-md transition-all active:scale-[0.99] text-center flex items-center justify-center gap-2"
              style={{
                background: isStashed ? "linear-gradient(135deg, #059669 0%, #10B981 100%)" : "linear-gradient(135deg, #1A6FEB 0%, #0D9488 100%)",
                color: "white"
              }}
            >
              {isStashed ? "✓ Stashed in Bucket List" : "🪣 Add to Bucket List"}
            </button>

            <button
              onClick={() => navigate("/main/navigation")}
              className="w-full bg-gray-100 hover:bg-gray-200 border-none rounded-2xl py-3 font-bold text-sm text-gray-800 cursor-pointer transition-colors text-center"
            >
              🗺️ Start Live Turn Guidance
            </button>
          </div>

        </div>

        {/* Right Column: Directions Panel, Descriptions, Checklist */}
        <div className="md:col-span-6 lg:col-span-7 flex flex-col gap-6">
          
          {/* Description */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="font-extrabold text-lg text-gray-900 mb-2">About Destination</div>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed m-0">{place.description}</p>
          </div>

          {/* DYNAMIC TRANSIT DIRECTIONS PANEL */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="font-extrabold text-base text-gray-900 mb-3.5">Transit Directions Guide</div>
            
            {/* Tabs toggle */}
            <div className="flex gap-2 mb-4">
              {[
                { id: "subway", label: "🚇 Subway (Metro)" },
                { id: "bus", label: "🚌 Low-Floor Bus" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setTransitTab(tab.id)}
                  className="flex-1 py-2 px-1 border border-solid rounded-xl font-bold text-xs cursor-pointer text-center transition-colors"
                  style={{
                    backgroundColor: transitTab === tab.id ? themeColor.blueLight : "white",
                    borderColor: transitTab === tab.id ? themeColor.blue : "#E5E7EB",
                    color: transitTab === tab.id ? themeColor.blue : "#4B5563"
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Directions sequence */}
            <div className="flex flex-col gap-3">
              <div className="font-bold text-sm text-gray-800 mb-1">
                {transitDirections[transitTab].title}
              </div>

              {transitDirections[transitTab].steps.map((step, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <span className="text-xs text-gray-700 leading-normal">{step}</span>
                </div>
              ))}

              <div className="bg-sky-50 border border-solid border-sky-100 rounded-xl p-3 text-xs text-sky-800 font-semibold mt-1">
                💡 {transitDirections[transitTab].note}
              </div>
            </div>
          </div>

          {/* Verified Checklists */}
          <div className="bg-emerald-50/70 border border-solid border-emerald-250 rounded-3xl p-6 flex flex-col gap-4">
            <div className="font-extrabold text-base text-emerald-800">♿ Verified Accessibility Info</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {accessibilityDetails.map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-4 flex gap-3.5 items-start border border-emerald-100/60 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-emerald-900 leading-none mb-1">{item.label}</div>
                    <div className="text-[11.5px] text-gray-600 leading-relaxed">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="font-bold text-base text-gray-900 mb-3">Accessibility Tags</div>
            <div className="flex flex-wrap gap-2">
              {place.badges.map((badge) => (
                <span
                  key={badge}
                  className="bg-blue-50 text-blue-600 text-xs font-bold py-2 px-4.5 rounded-full shadow-sm"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
