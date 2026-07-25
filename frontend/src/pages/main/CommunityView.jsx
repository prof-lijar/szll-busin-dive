import { useState } from "react"
import {
  MessageSquare,
  Heart,
  Share2,
  Plus,
  Star,
  ShieldCheck,
  MapPin,
  Route,
  Sparkles,
  Compass,
  Coffee,
  Utensils,
  Clock,
  Footprints,
  Bookmark,
  Search,
  CheckCircle2,
  X,
  BadgeCheck,
  Send,
  Layers,
  ThumbsUp,
  Award,
  ChevronRight
} from "lucide-react"

export default function CommunityView({ initialFeed, themeColor }) {
  // ENHANCED DEFAULT COMMUNITY FEED FOR 3 POST TYPES (Route, Place, Tip)
  const defaultFeed = [
    {
      id: 1,
      type: "route", // ROUTE EXPERIENCE POST
      user: "Min-Jun Park",
      avatar: "MP",
      avatarColor: "linear-gradient(135deg, #1A6FEB, #0D9488)",
      time: "2 hours ago",
      userBadge: "Power Traveler",
      badgeLabel: "Route Experience",
      badgeColor: "#059669",
      // Route Card on top
      routeData: {
        title: "Haeundae Beach & Marine City Coastal Boardwalk Loop",
        distance: "2.8 km",
        duration: "45 min",
        accessibilityScore: 98,
        stops: ["Café Momos Flagship", "Haeundae Beach Boardwalk", "Dongbaekseom Sunset Deck"]
      },
      content: "Just completed this incredible 2.8 km coastal route with my electric wheelchair! Zero curb steps, smooth paved concrete all the way to Dongbaekseom, and accessible restrooms at every 500 meters.",
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=800&h=450&fit=crop&auto=format",
      likes: 42,
      comments: 12,
      saves: 8
    },
    {
      id: 2,
      type: "place", // PLACE REVIEW POST
      user: "Seo-Yeon Kim",
      avatar: "SK",
      avatarColor: "linear-gradient(135deg, #E11D48, #F59E0B)",
      time: "5 hours ago",
      userBadge: "Accessibility Inspector",
      badgeLabel: "Place Review",
      badgeColor: "#1A6FEB",
      // Place Card on top
      placeData: {
        title: "Gamcheon Culture Village Elevator & Art Center",
        category: "Culture · Saha-gu",
        rating: 4.8,
        reviews: 312,
        accessibilityScore: 86,
        tags: ["Elevator Gallery", "Braille Signage", "Tactile Paths"],
        image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=800&h=450&fit=crop&auto=format"
      },
      content: "I was worried Gamcheon would be impossible for a manual wheelchair due to the steep hills, but the main art gallery now features a high-capacity glass elevator and flat viewing decks! Staff were super helpful.",
      likes: 58,
      comments: 19,
      saves: 15
    },
    {
      id: 3,
      type: "tip", // FREESTYLE LOCAL TIP
      user: "Ji-Hoon Choi",
      avatar: "JC",
      avatarColor: "linear-gradient(135deg, #7C3AED, #2563EB)",
      time: "Yesterday",
      userBadge: "Local Guide",
      badgeLabel: "Local Insider Tip",
      badgeColor: "#7C3AED",
      content: "💡 Pro Tip for Jagalchi Seafood Market: Head directly to Gate 4! It has an automated wide ramp and an elevator taking you straight to the 2nd floor accessible dining hall without dealing with fish market water splatters on your wheels.",
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=800&h=450&fit=crop&auto=format",
      likes: 89,
      comments: 24,
      saves: 31
    }
  ]

  const [feed, setFeed] = useState(defaultFeed)
  const [activeSubTab, setActiveSubTab] = useState("All Posts")
  const [searchQuery, setSearchQuery] = useState("")
  const [likedPosts, setLikedPosts] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [showWriteModal, setShowWriteModal] = useState(false)

  // NEW POST FORM STATES
  const [postType, setPostType] = useState("route") // "route" | "place" | "tip"
  const [postTitle, setPostTitle] = useState("")
  const [postText, setPostText] = useState("")
  const [postRating, setPostRating] = useState(5)
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0)

  const presetPhotos = [
    "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=800&h=450&fit=crop&auto=format",
    "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=800&h=450&fit=crop&auto=format",
    "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=800&h=450&fit=crop&auto=format"
  ]

  const subTabs = [
    { label: "All Posts", count: feed.length },
    { label: "Routes", count: feed.filter(f => f.type === "route").length },
    { label: "Place Reviews", count: feed.filter(f => f.type === "place").length },
    { label: "Local Tips", count: feed.filter(f => f.type === "tip").length }
  ]

  const handleLike = (postId) => {
    setLikedPosts(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    )
  }

  const handleSave = (postId) => {
    setSavedPosts(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    )
  }

  const handleCreatePost = (e) => {
    e.preventDefault()
    if (!postText.trim()) return

    const newPost = {
      id: Date.now(),
      type: postType,
      user: "Ji-Su Lee",
      avatar: "JS",
      avatarColor: "linear-gradient(135deg, #1A6FEB, #0D9488)",
      time: "Just now",
      userBadge: "Verified Explorer",
      badgeLabel: postType === "route" ? "Route Experience" : postType === "place" ? "Place Review" : "Local Insider Tip",
      badgeColor: postType === "route" ? "#059669" : postType === "place" ? "#1A6FEB" : "#7C3AED",
      routeData: postType === "route" ? {
        title: postTitle || "Custom Barrier-Free Busan Route",
        distance: "2.1 km",
        duration: "35 min",
        accessibilityScore: 96,
        stops: ["Start Point", "Mid-Way Rest Pavilion", "Final Viewpoint"]
      } : null,
      placeData: postType === "place" ? {
        title: postTitle || "Busan Destination Review",
        category: "Attraction · Busan",
        rating: postRating,
        reviews: 1,
        accessibilityScore: 95,
        tags: ["Step-Free Entry", "Braille Menu"],
        image: presetPhotos[selectedPhotoIdx]
      } : null,
      content: postText,
      image: presetPhotos[selectedPhotoIdx],
      likes: 0,
      comments: 0,
      saves: 0
    }

    setFeed([newPost, ...feed])
    setPostText("")
    setPostTitle("")
    setShowWriteModal(false)
  }

  const filteredFeed = feed.filter((post) => {
    const matchesTab =
      activeSubTab === "All Posts" ||
      (activeSubTab === "Routes" && post.type === "route") ||
      (activeSubTab === "Place Reviews" && post.type === "place") ||
      (activeSubTab === "Local Tips" && post.type === "tip")

    const matchesSearch =
      !searchQuery.trim() ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.routeData?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.placeData?.title.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesTab && matchesSearch
  })

  return (
    <div className="pb-24 md:pb-12 animate-fadeInUp max-w-[1400px] mx-auto min-h-screen">
      
      {/* 1. HERO BANNER HEADER */}
      <div className="bg-gradient-to-tr from-blue-700 via-blue-600 to-teal-600 p-8 md:p-10 rounded-3xl relative overflow-hidden text-white shadow-md mb-6">
        <div className="relative z-10 max-w-3xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-200" /> Barrier-Free Traveler Community
            </div>
            
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-2 font-display">
              Real Experiences & Local Insights
            </h1>
            
            <p className="text-white/80 text-xs md:text-sm leading-relaxed">
              Explore authentic barrier-free route reviews, place accessibility ratings, and local tips shared by fellow travelers in Busan.
            </p>
          </div>

          <button
            onClick={() => setShowWriteModal(true)}
            className="bg-white hover:bg-slate-100 text-blue-700 font-extrabold border-none rounded-2xl py-3.5 px-6 text-xs md:text-sm cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2 self-start md:self-auto flex-shrink-0"
          >
            <Plus className="w-4 h-4 text-blue-600 stroke-[3]" />
            <span>Share Experience</span>
          </button>
        </div>
      </div>

      {/* 2. SEARCH & SUB-TAB NAVIGATION BAR */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
        
        {/* Sub-Tab Filter Pills */}
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto no-scrollbar">
          {subTabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setActiveSubTab(tab.label)}
              className={`py-2.5 px-4 rounded-xl border-none font-extrabold text-xs cursor-pointer transition-all flex items-center gap-2 flex-shrink-0 ${
                activeSubTab === tab.label
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-transparent text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label === "Routes" && <Route className="w-3.5 h-3.5" />}
              {tab.label === "Place Reviews" && <MapPin className="w-3.5 h-3.5" />}
              {tab.label === "Local Tips" && <Sparkles className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                activeSubTab === tab.label ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Quick Search Input */}
        <div className="relative flex items-center bg-white rounded-2xl px-4 py-2.5 border border-slate-200 shadow-xs focus-within:border-blue-500 transition-all min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search routes, places, or tips…"
            className="border-none outline-none w-full text-xs text-slate-800 bg-transparent font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>

      {/* 3. COMMUNITY FEED GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredFeed.map((post) => {
          const isLiked = likedPosts.includes(post.id)
          const isSaved = savedPosts.includes(post.id)
          const currentLikes = post.likes + (isLiked ? 1 : 0)

          return (
            <div
              key={post.id}
              className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 animate-fadeInUp flex flex-col justify-between hover:border-slate-300 transition-all"
            >
              <div>
                
                {/* Author Header */}
                <div className="p-5 pb-3 flex items-center justify-between gap-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0 shadow-sm"
                      style={{ background: post.avatarColor }}
                    >
                      {post.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-sm text-slate-900 leading-none">{post.user}</span>
                        <BadgeCheck className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="text-[11px] text-slate-400 font-semibold mt-1 flex items-center gap-1.5">
                        <span>{post.time}</span>
                        <span>•</span>
                        <span className="text-blue-600 font-bold">{post.userBadge}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className="text-[10.5px] font-extrabold py-1 px-3 rounded-full flex items-center gap-1 flex-shrink-0"
                    style={{ backgroundColor: `${post.badgeColor}15`, color: post.badgeColor }}
                  >
                    {post.type === "route" && <Route className="w-3 h-3" />}
                    {post.type === "place" && <MapPin className="w-3 h-3" />}
                    {post.type === "tip" && <Sparkles className="w-3 h-3" />}
                    {post.badgeLabel}
                  </span>
                </div>

                {/* ---------------- TYPE 1: ROUTE CARD ON TOP ---------------- */}
                {post.type === "route" && post.routeData && (
                  <div className="p-4 mx-5 mt-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                        <Route className="w-3.5 h-3.5 text-emerald-600" /> Verified Accessible Route
                      </span>
                      <span className="bg-emerald-600 text-white text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full shadow-2xs">
                        ♿ {post.routeData.accessibilityScore}% Match
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                      {post.routeData.title}
                    </h4>

                    <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                      <span className="flex items-center gap-1">
                        <Footprints className="w-3.5 h-3.5 text-slate-400" /> {post.routeData.distance}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {post.routeData.duration}
                      </span>
                    </div>

                    {/* Route Stop Sequence Timeline */}
                    <div className="pt-2 border-t border-emerald-200/60 flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-900 font-extrabold">
                      {post.routeData.stops.map((stop, i) => (
                        <div key={i} className="flex items-center gap-1">
                          <span className="bg-white text-emerald-800 px-2 py-0.5 rounded-lg border border-emerald-200 shadow-2xs">
                            {stop}
                          </span>
                          {i < post.routeData.stops.length - 1 && (
                            <ChevronRight className="w-3 h-3 text-emerald-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ---------------- TYPE 2: PLACE CARD ON TOP ---------------- */}
                {post.type === "place" && post.placeData && (
                  <div className="p-4 mx-5 mt-4 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img
                        src={post.placeData.image}
                        alt={post.placeData.title}
                        className="w-14 h-14 rounded-xl object-cover flex-shrink-0 shadow-2xs"
                      />
                      <div className="truncate">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                          {post.placeData.category}
                        </span>
                        <h4 className="font-extrabold text-sm text-slate-900 truncate">
                          {post.placeData.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mt-1">
                          <span className="flex items-center gap-0.5 text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {post.placeData.rating}
                          </span>
                          <span className="text-slate-400">({post.placeData.reviews})</span>
                          <span className="text-emerald-700 font-extrabold">♿ {post.placeData.accessibilityScore}% Match</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------- TYPE 3: FREESTYLE LOCAL TIP ---------------- */}
                {post.type === "tip" && (
                  <div className="mx-5 mt-4 px-3.5 py-1.5 bg-purple-50 border border-purple-200 rounded-xl inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-700">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" /> Local Insider Tip & Advice
                  </div>
                )}

                {/* Post Body Content */}
                <div className="p-5">
                  <p className="text-slate-800 text-xs md:text-sm leading-relaxed m-0 font-medium">
                    {post.content}
                  </p>
                </div>

                {/* Optional Attached Media Photo */}
                {post.image && (
                  <div className="px-5 pb-3">
                    <div className="h-[220px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                      <img src={post.image} alt="Community Post Attachment" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}

              </div>

              {/* Card Interactive Footer */}
              <div className="p-4 px-5 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`bg-white border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5 cursor-pointer text-xs font-extrabold transition-all shadow-2xs ${
                      isLiked ? "text-rose-600 border-rose-200 bg-rose-50/50" : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-rose-500 text-rose-500" : "text-slate-500"}`} />
                    <span>{currentLikes}</span>
                  </button>

                  <button className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl px-3 py-1.5 flex items-center gap-1.5 cursor-pointer text-xs font-extrabold transition-all shadow-2xs">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                    <span>{post.comments}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSave(post.id)}
                    className={`bg-white border rounded-xl p-2 cursor-pointer transition-all ${
                      isSaved ? "text-blue-600 border-blue-200 bg-blue-50" : "text-slate-400 border-slate-200 hover:text-slate-700"
                    }`}
                    title="Bookmark post"
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? "fill-blue-600 text-blue-600" : ""}`} />
                  </button>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(post.content)
                      alert("Post content copied to clipboard!")
                    }}
                    className="bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-xl p-2 cursor-pointer transition-all"
                    title="Share post"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          )
        })}
      </div>

      {/* 4. WRITE POST MODAL DIALOG */}
      {showWriteModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[999] backdrop-blur-sm animate-fadeInUp">
          <div className="bg-white rounded-3xl p-6 md:p-7 w-full max-w-[480px] shadow-2xl border border-slate-200">
            
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="font-extrabold text-lg text-slate-900 font-display">Share Experience</span>
              </div>
              <button
                onClick={() => setShowWriteModal(false)}
                className="bg-slate-100 hover:bg-slate-200 border-none rounded-full w-8 h-8 flex items-center justify-center text-slate-600 cursor-pointer font-bold transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreatePost} className="flex flex-col gap-4">
              
              {/* Post Type Selector */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2 uppercase tracking-wider">
                  Select Post Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { type: "route", label: "Route Review", icon: Route, color: "emerald" },
                    { type: "place", label: "Place Review", icon: MapPin, color: "blue" },
                    { type: "tip", label: "Local Tip", icon: Sparkles, color: "purple" }
                  ].map(t => {
                    const IconComp = t.icon
                    const isSelected = postType === t.type
                    return (
                      <button
                        key={t.type}
                        type="button"
                        onClick={() => setPostType(t.type)}
                        className={`py-2.5 px-2 rounded-xl border text-center font-extrabold text-xs cursor-pointer transition-all flex flex-col items-center gap-1 ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span>{t.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Title input for Route / Place reviews */}
              {postType !== "tip" && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider">
                    {postType === "route" ? "Route Name" : "Destination Name"}
                  </label>
                  <input
                    type="text"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder={postType === "route" ? "e.g. Haeundae Coastal & Marine City Loop" : "e.g. Gamcheon Culture Village Elevator Gallery"}
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-900 outline-none focus:border-blue-500 font-medium"
                    required
                  />
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Experience & Accessibility Details
                </label>
                <textarea
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Share details about ramp slope, elevator width, step-free access, smooth paved paths, or accessible restrooms..."
                  rows="4"
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-900 outline-none focus:border-blue-500 font-medium"
                  required
                />
              </div>

              {/* Image Preset Selector */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2 uppercase tracking-wider">
                  Attach Photo Preset
                </label>
                <div className="flex gap-2.5">
                  {presetPhotos.map((url, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedPhotoIdx(idx)}
                      className={`flex-1 h-14 rounded-xl overflow-hidden cursor-pointer border-2 relative transition-all ${
                        idx === selectedPhotoIdx ? "border-blue-600 ring-2 ring-blue-100" : "border-slate-200"
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      {idx === selectedPhotoIdx && (
                        <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center text-white text-xs font-bold">✓</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-2xl py-3.5 text-xs md:text-sm cursor-pointer shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 mt-2"
              >
                <Send className="w-4 h-4" /> Submit Community Post
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  )
}
