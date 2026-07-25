import { useState, useEffect } from "react"
import { useRouter } from "../../components/router/Router"
import {
  Bot,
  Home,
  Compass,
  Sparkles,
  Users,
  User,
  Globe,
  Search,
  Heart,
  Bell,
  FolderHeart,
  ChevronDown,
  X,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Building2,
  MapPin
} from "lucide-react"
import "./MainApp.css"

export default function MainLayout({ children, bucketList = [], onToggleBucketList }) {
  const { path, navigate } = useRouter()
  const [showDrawer, setShowDrawer] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("EN")

  // shortLabel keeps the 5-item bottom tab bar from overflowing at 320-375px
  const navItems = [
    { id: "guide", label: "Boogi AI Guide", shortLabel: "Boogi", route: "/main/guide", icon: Bot },
    { id: "home", label: "Home", shortLabel: "Home", route: "/main/home", icon: Home },
    { id: "explore", label: "Explore", shortLabel: "Explore", route: "/main/explore", icon: Compass },
    { id: "planner", label: "AI Planner", shortLabel: "Planner", route: "/main/planner", icon: Sparkles },
    { id: "community", label: "Community", shortLabel: "Social", route: "/main/community", icon: Users }
  ]

  const isCurrentRoute = (route) => path === route || (route !== "/main/home" && path.startsWith(route))

  // Lock background scroll while the drawer is open (the page itself scrolls now)
  useEffect(() => {
    if (!showDrawer) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [showDrawer])

  return (
    <div className="min-h-[100svh] w-full bg-[#F8FAFC] font-sans flex flex-col relative overflow-x-hidden">
      
      {/* DESKTOP GLASSMORPHISM HEADER BAR */}
      <header className="hidden md:flex items-center justify-between px-8 py-3.5 bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-50 shadow-xs sticky top-0 transition-all">
        
        {/* Left Section: Logo & Brand */}
        <div
          onClick={() => navigate("/main/home")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-blue-700 to-teal-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-[16px] text-slate-900 leading-none tracking-tight flex items-center gap-1.5 font-display">
              <span>Explore Busan</span>
              <span className="bg-emerald-100 text-emerald-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-200">
                Accessibility
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-1 tracking-wide flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600" /> Barrier-Free Travel Network
            </div>
          </div>
        </div>

        {/* Middle Navigation Tabs Links */}
        <nav className="flex gap-2 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
          {navItems.map((item) => {
            const IconComponent = item.icon
            const active = isCurrentRoute(item.route)
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.route)}
                className={`border-none cursor-pointer font-bold text-xs md:text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                  active
                    ? "bg-white text-blue-600 shadow-sm"
                    : "bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <IconComponent className={`w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right Section: Language, Search, Notifications, Cart and Profile */}
        <div className="flex items-center gap-3">
          
          {/* Language Selector Pill */}
          <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl px-3 py-1.5 cursor-pointer text-xs font-bold text-slate-700 transition-colors">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{selectedLanguage}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {/* Quick Search Trigger */}
          <button
            onClick={() => navigate("/main/explore")}
            className="p-2 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl cursor-pointer text-slate-600 transition-colors"
            title="Search locations"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Favorites heart trigger */}
          <button
            onClick={() => navigate("/main/profile")}
            className="p-2 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl cursor-pointer text-slate-600 hover:text-red-500 transition-colors"
            title="Saved favorites"
          >
            <Heart className="w-4 h-4" />
          </button>

          {/* Notifications bell */}
          <button className="p-2 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl cursor-pointer text-slate-600 transition-colors relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 bg-blue-600 w-2 h-2 rounded-full ring-2 ring-white" />
          </button>

          {/* Bucket list cart indicator */}
          <button
            onClick={() => setShowDrawer(true)}
            className="relative p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-xl cursor-pointer flex items-center justify-center text-blue-700 transition-colors"
            title="Stashed Bucket List"
          >
            <FolderHeart className="w-4.5 h-4.5" />
            {bucketList.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-extrabold text-[10px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-xs">
                {bucketList.length}
              </span>
            )}
          </button>

          {/* User Profile Avatar */}
          <div
            onClick={() => navigate("/main/profile")}
            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white font-extrabold text-xs shadow-sm cursor-pointer hover:scale-105 transition-transform border-2 border-white"
          >
            JS
          </div>
        </div>

      </header>

      {/* MOBILE TOP BAR HEADER */}
      <header className="md:hidden sticky top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 flex justify-between items-center gap-2 z-45 shadow-xs">
        <div
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          onClick={() => navigate("/main/home")}
        >
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white text-sm shadow-sm flex-shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-base text-slate-900 tracking-tight font-display truncate">
            Explore Busan
          </span>
        </div>

        <button
          onClick={() => setShowDrawer(true)}
          aria-label="Open bucket list"
          className="relative flex-shrink-0 w-11 h-11 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-xl cursor-pointer text-blue-700"
        >
          <FolderHeart className="w-5 h-5" />
          {bucketList.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-extrabold text-[9px] rounded-full w-4.5 h-4.5 flex items-center justify-center border-2 border-white">
              {bucketList.length}
            </span>
          )}
        </button>
      </header>

      {/* MAIN VIEW CONTENT WRAPPER */}
      <main className="flex-grow w-full">
        {/* pb clears the fixed mobile tab bar + iOS home indicator; reset at md */}
        <div className="max-w-[1440px] mx-auto px-3 py-4 sm:px-6 md:p-8 min-h-[calc(100svh-80px)] pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-8">
          {children}
        </div>
      </main>

      {/* MOBILE STICKY BOTTOM TAB BAR */}
      <nav
        aria-label="Main navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 border-t border-slate-200 flex items-stretch shadow-lg z-[100] backdrop-blur-md pt-2 px-1 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        {navItems.map((tab) => {
          const IconComp = tab.icon
          const active = isCurrentRoute(tab.route)
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.route)}
              aria-current={active ? "page" : undefined}
              aria-label={tab.label}
              className="flex-1 min-w-0 bg-none border-none cursor-pointer flex flex-col items-center justify-end gap-1 px-0.5 py-1 min-h-[44px] relative focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 rounded-xl"
            >
              {tab.id === "planner" ? (
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md bg-gradient-to-tr from-blue-600 to-teal-500 text-white -mt-5 border-2 border-white flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              ) : (
                <IconComp className={`w-5 h-5 flex-shrink-0 ${active ? "text-blue-600" : "text-slate-400"}`} />
              )}
              <span
                className="text-[10px] leading-tight font-bold tracking-tight transition-colors mt-0.5 w-full truncate text-center"
                style={{ color: active ? "#1A6FEB" : "#64748B" }}
              >
                {tab.shortLabel}
              </span>
            </button>
          )
        })}
      </nav>

      {/* BUCKET LIST SIDE-OVER DRAWER MODAL */}
      {showDrawer && (
        <>
          <div className="drawer-overlay animate-fadeIn" onClick={() => setShowDrawer(false)} />
          <div className={`bucket-drawer ${showDrawer ? "open" : ""}`}>
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-150 flex justify-between items-center bg-slate-50">
              <div>
                <span className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <FolderHeart className="w-5 h-5 text-blue-600" /> Stashed Bucket List
                </span>
                <div className="text-[11px] text-slate-500 mt-0.5">{bucketList.length} saved destinations</div>
              </div>
              <button
                onClick={() => setShowDrawer(false)}
                className="w-8 h-8 rounded-full border-none bg-slate-200 hover:bg-slate-300 cursor-pointer font-bold text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bucket List Items */}
            <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-3">
              {bucketList.length === 0 ? (
                <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-2">
                  <FolderHeart className="w-10 h-10 text-slate-300 stroke-[1.5]" />
                  <p className="text-xs font-bold text-slate-500">Your bucket list is empty</p>
                  <p className="text-[11px] text-slate-400 max-w-xs">Click the heart or stash button on any location card to save places here.</p>
                </div>
              ) : (
                bucketList.map((place) => (
                  <div key={place.id} className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <img src={place.image} alt={place.title} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <div className="font-extrabold text-xs text-slate-900 leading-tight">{place.title}</div>
                        <div className="text-[10.5px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-blue-500" /> {place.distance || "Busan"}
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => onToggleBucketList && onToggleBucketList(place)}
                      className="bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 border-none rounded-xl p-2 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            {bucketList.length > 0 && (
              <div className="p-5 border-t border-slate-150 bg-slate-50">
                <button
                  onClick={() => {
                    setShowDrawer(false)
                    navigate("/main/planner")
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-2xl py-3 text-xs cursor-pointer shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Build AI Itinerary from List</span>
                </button>
              </div>
            )}

          </div>
        </>
      )}

    </div>
  )
}
