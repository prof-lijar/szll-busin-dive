import { useState, useEffect, useMemo } from "react"
import { useRouter } from "../../components/router/Router"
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
  FolderHeart,
  FileText,
  Check,
  Award,
  Layers
} from "lucide-react"

export default function CommunityView({ initialFeed, themeColor, places = [], savedPlans = [] }) {
  const { navigate } = useRouter()

  // DEFAULT COMMUNITY FEED WITH RICH AUDIT POSTS
  const defaultFeed = [
    {
      id: 1,
      type: "route",
      user: "Min-Jun Park",
      avatar: "MP",
      avatarColor: "linear-gradient(135deg, #1A6FEB, #0D9488)",
      time: "2 hours ago",
      userBadge: "Power Traveler",
      badgeLabel: "Route Experience",
      badgeColor: "#059669",
      routeData: {
        title: "Haeundae Beach & Marine City Coastal Boardwalk Loop",
        distance: "2.8 km",
        duration: "45 min",
        accessibilityScore: 98,
        stops: ["Café Momos Flagship", "Haeundae Beach Boardwalk", "Dongbaekseom Sunset Deck"]
      },
      content: "Just completed this 2.8 km coastal route with my electric wheelchair! Zero curb steps, smooth paved concrete all the way to Dongbaekseom, and accessible restrooms every 500 meters.",
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=800&h=450&fit=crop&auto=format",
      checklist: ["100% Step-Free Entry", "Accessible Restroom", "Wheelchair Loan"],
      likes: 42,
      comments: 12,
      saves: 8,
      verifiedAudit: true
    },
    {
      id: 2,
      type: "place",
      user: "Seo-Yeon Kim",
      avatar: "SK",
      avatarColor: "linear-gradient(135deg, #E11D48, #F59E0B)",
      time: "5 hours ago",
      userBadge: "Accessibility Inspector",
      badgeLabel: "Place Review",
      badgeColor: "#1A6FEB",
      placeData: {
        title: "Gamcheon Culture Village Elevator & Art Center",
        category: "Culture · Saha-gu",
        rating: 4.8,
        reviews: 312,
        accessibilityScore: 86,
        tags: ["Elevator Gallery", "Braille Signage", "Tactile Paths"],
        image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=800&h=450&fit=crop&auto=format"
      },
      content: "I was worried Gamcheon would be impossible for a manual wheelchair due to steep hills, but the main art gallery now features a high-capacity glass elevator and flat viewing decks!",
      checklist: ["Accessible Elevator", "Tactile Guidance / Braille", "Accessible Parking"],
      likes: 58,
      comments: 19,
      saves: 15,
      verifiedAudit: true
    },
    {
      id: 3,
      type: "tip",
      user: "Ji-Hoon Choi",
      avatar: "JC",
      avatarColor: "linear-gradient(135deg, #7C3AED, #2563EB)",
      time: "Yesterday",
      userBadge: "Local Guide",
      badgeLabel: "Local Insider Tip",
      badgeColor: "#7C3AED",
      content: "💡 Pro Tip for Jagalchi Seafood Market: Head directly to Gate 4! It has an automated wide ramp and an elevator taking you straight to the 2nd floor accessible dining hall without dealing with wet market floors.",
      checklist: ["100% Step-Free Entry", "Accessible Elevator"],
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=800&h=450&fit=crop&auto=format",
      likes: 89,
      comments: 24,
      saves: 31,
      verifiedAudit: true
    }
  ]

  const [feed, setFeed] = useState(() => {
    try {
      const saved = localStorage.getItem("szll_community_feed")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (e) {
      console.error(e)
    }
    return defaultFeed
  })

  useEffect(() => {
    try {
      localStorage.setItem("szll_community_feed", JSON.stringify(feed))
    } catch (e) {
      console.error(e)
    }
  }, [feed])
  const [activeSubTab, setActiveSubTab] = useState("All Posts")
  const [searchQuery, setSearchQuery] = useState("")
  const [likedPosts, setLikedPosts] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [showWriteModal, setShowWriteModal] = useState(false)

  // NEW REVIEW POST FORM STATES
  const [postType, setPostType] = useState("place") // "place" | "route" | "tip"
  const [postTitle, setPostTitle] = useState("")
  const [postText, setPostText] = useState("")
  const [postRating, setPostRating] = useState(5)
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0)
  
  // ATTRACTION SEARCH IN MODAL
  const [placeSearchInput, setPlaceSearchInput] = useState("")
  const [selectedAttraction, setSelectedAttraction] = useState(null)
  
  // ACCESSIBILITY VERIFICATION CHECKLIST IN MODAL
  const [checklistState, setChecklistState] = useState({
    stepFree: true,
    elevator: true,
    toilet: true,
    parking: false,
    braille: false,
    wheelchair: true
  })

  // ATTACHED SAVED PLAN
  const [attachedPlanId, setAttachedPlanId] = useState("")

  const presetPhotos = [
    "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=800&h=450&fit=crop&auto=format",
    "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=800&h=450&fit=crop&auto=format",
    "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=800&h=450&fit=crop&auto=format"
  ]

  // ACCESSIBILITY CHECKLIST OPTIONS
  const checklistOptions = [
    { key: "stepFree", label: "100% Step-Free / Ramp", icon: ShieldCheck },
    { key: "elevator", label: "Accessible Elevator", icon: Layers },
    { key: "toilet", label: "Dedicated Accessible WC", icon: CheckCircle2 },
    { key: "parking", label: "Accessible Parking Bay", icon: MapPin },
    { key: "braille", label: "Tactile Guidance / Braille", icon: Compass },
    { key: "wheelchair", label: "Free Wheelchair Loan", icon: Sparkles }
  ]

  // SEARCHABLE ATTRACTIONS DROPDOWN FILTER
  const matchingAttractions = useMemo(() => {
    if (!placeSearchInput.trim() || !places) return []
    const q = placeSearchInput.toLowerCase()
    return places.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 5)
  }, [placeSearchInput, places])

  const subTabs = [
    { label: "All Posts", count: feed.length },
    { label: "Place Reviews", count: feed.filter(f => f.type === "place").length },
    { label: "Routes", count: feed.filter(f => f.type === "route").length },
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

  const handleToggleChecklist = (key) => {
    setChecklistState(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleCreatePost = (e) => {
    e.preventDefault()
    if (!postText.trim()) return

    const activeChecklistLabels = checklistOptions
      .filter(opt => checklistState[opt.key])
      .map(opt => opt.label)

    const chosenPlan = (savedPlans || []).find(p => String(p.id) === String(attachedPlanId))

    const targetTitle = selectedAttraction ? selectedAttraction.title : (postTitle || "Busan Accessibility Review")
    const targetImage = selectedAttraction ? selectedAttraction.image : presetPhotos[selectedPhotoIdx]

    const newPost = {
      id: Date.now(),
      type: postType,
      user: "Ji-Su Lee",
      avatar: "JS",
      avatarColor: "linear-gradient(135deg, #1A6FEB, #0D9488)",
      time: "Just now",
      userBadge: "Community Auditor",
      badgeLabel: postType === "route" ? "Route Experience" : postType === "place" ? "Place Review" : "Local Tip",
      badgeColor: postType === "route" ? "#059669" : postType === "place" ? "#1A6FEB" : "#7C3AED",
      routeData: postType === "route" ? {
        title: targetTitle,
        distance: "2.5 km",
        duration: "40 min",
        accessibilityScore: 97,
        stops: ["Start Point", "Accessible Restroom", "Scenic Viewpoint"]
      } : null,
      placeData: postType === "place" ? {
        title: targetTitle,
        category: selectedAttraction ? selectedAttraction.category : "Attraction · Busan",
        rating: postRating,
        reviews: 1,
        accessibilityScore: 95,
        tags: activeChecklistLabels.slice(0, 2),
        image: targetImage
      } : null,
      content: postText,
      checklist: activeChecklistLabels,
      image: targetImage,
      attachedPlan: chosenPlan || null,
      likes: 0,
      comments: 0,
      saves: 0,
      verifiedAudit: true
    }

    setFeed([newPost, ...feed])
    setPostText("")
    setPostTitle("")
    setPlaceSearchInput("")
    setSelectedAttraction(null)
    setAttachedPlanId("")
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
      
      {/* 1. HERO & LIVE COMMUNITY AUDIT IMPACT BANNER */}
      <div className="bg-gradient-to-tr from-blue-700 via-blue-600 to-teal-600 p-8 md:p-10 rounded-3xl relative overflow-hidden text-white shadow-md mb-6">
        <div className="relative z-10 max-w-4xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-blue-200" /> Barrier-Free Community Intelligence
            </div>
            
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight font-display">
              Review Attractions & Update Map Data
            </h1>
            
            <p className="text-white/80 text-xs md:text-sm leading-relaxed max-w-2xl">
              Search any Busan destination, submit accessibility checklists, and attach completed trip plans. Your review feedback updates our map database in real time!
            </p>

            {/* Live Community Audit Counter Strip */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>{feed.length + 142} Community Audits Verified</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
                <MapPin className="w-4 h-4 text-amber-300" />
                <span>38 Map Destinations Updated</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowWriteModal(true)}
            className="bg-white hover:bg-slate-100 text-blue-700 font-extrabold border-none rounded-2xl py-4 px-6 text-xs md:text-sm cursor-pointer shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-blue-600 stroke-[3]" />
            <span>Review Attraction & Experience</span>
          </button>
        </div>
      </div>

      {/* 2. SUB-TAB & SEARCH BAR */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
        
        {/* Sub-Tab Filter Pills */}
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs overflow-x-auto no-scrollbar">
          {subTabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setActiveSubTab(tab.label)}
              className={`py-2.5 px-4 rounded-xl border-none font-extrabold text-xs cursor-pointer transition-all flex items-center gap-2 shrink-0 ${
                activeSubTab === tab.label
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-transparent text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label === "Place Reviews" && <MapPin className="w-3.5 h-3.5" />}
              {tab.label === "Routes" && <Route className="w-3.5 h-3.5" />}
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

        {/* Quick Search Bar */}
        <div className="relative flex items-center bg-white rounded-2xl px-4 py-2.5 border border-slate-200 shadow-2xs focus-within:border-blue-500 transition-all min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search attractions, reviews, or tips…"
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
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm"
                      style={{ background: post.avatarColor }}
                    >
                      {post.avatar}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                        <span>{post.user}</span>
                        {post.verifiedAudit && (
                          <ShieldCheck className="w-4 h-4 text-emerald-600" title="Verified Accessibility Audit" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {post.time} · <span className="text-slate-600 font-bold">{post.userBadge}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className="text-[11px] font-extrabold px-3 py-1 rounded-full text-white shadow-2xs"
                    style={{ backgroundColor: post.badgeColor }}
                  >
                    {post.badgeLabel}
                  </span>
                </div>

                {/* Attached Place / Route Details Card */}
                {post.placeData && (
                  <div className="p-4 m-4 mb-2 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                    <img src={post.placeData.image} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">
                        {post.placeData.category}
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 truncate">
                        {post.placeData.title}
                      </h4>
                      <div className="flex items-center gap-1 text-xs mt-1 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {post.placeData.rating || "4.8"}
                        <span className="text-slate-400 font-normal ml-1">· Verified Map Attraction</span>
                      </div>
                    </div>
                  </div>
                )}

                {post.routeData && (
                  <div className="p-4 m-4 mb-2 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                        <Route className="w-3 h-3" /> {post.routeData.distance} · {post.routeData.duration}
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                        {post.routeData.title}
                      </h4>
                    </div>
                    <span className="bg-emerald-600 text-white text-xs font-extrabold px-3 py-1 rounded-full shrink-0">
                      100% Step-Free
                    </span>
                  </div>
                )}

                {/* Main Review Post Text */}
                <div className="p-5 pt-3">
                  <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-medium">
                    {post.content}
                  </p>

                  {/* Checklist Verification Badges */}
                  {post.checklist && post.checklist.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {post.checklist.map((item, idx) => (
                        <span
                          key={idx}
                          className="bg-emerald-50 text-emerald-700 text-[10.5px] font-bold px-2.5 py-1 rounded-lg border border-emerald-200/60 flex items-center gap-1"
                        >
                          <Check className="w-3 h-3 text-emerald-600 stroke-[3]" /> {item}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Attached Trip Plan CTA */}
                  {post.attachedPlan && (
                    <div className="mt-3.5 p-3 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <div className="font-extrabold text-xs text-slate-900">{post.attachedPlan.title}</div>
                          <div className="text-[10.5px] text-blue-700 font-semibold">{post.attachedPlan.selectedDays || 1}-Day Completed Itinerary</div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          localStorage.setItem("szll_active_plan", JSON.stringify(post.attachedPlan))
                          navigate("/main/brochure")
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl border-none cursor-pointer transition-all shrink-0"
                      >
                        View Plan
                      </button>
                    </div>
                  )}
                </div>

                {/* Photo Image Attachment */}
                {post.image && !post.placeData && (
                  <div className="px-5 pb-3">
                    <img src={post.image} alt="" className="w-full h-[200px] rounded-2xl object-cover shadow-xs" />
                  </div>
                )}
              </div>

              {/* Card Bottom Footer: Actions */}
              <div className="p-4 px-5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 border-none bg-transparent cursor-pointer font-bold transition-all ${
                      isLiked ? "text-rose-500 scale-105" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500 text-rose-500" : ""}`} />
                    <span>{currentLikes}</span>
                  </button>

                  <div className="flex items-center gap-1.5 text-slate-500">
                    <MessageSquare className="w-4 h-4 text-slate-400" />
                    <span>{post.comments}</span>
                  </div>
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
                      alert("Post review copied to clipboard!")
                    }}
                    className="bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-xl p-2 cursor-pointer transition-all"
                    title="Share review"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          )
        })}
      </div>

      {/* 4. WRITE REVIEW & ACCESSIBILITY AUDIT MODAL */}
      {showWriteModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[999] backdrop-blur-sm animate-fadeInUp">
          <div className="bg-white rounded-3xl p-6 md:p-7 w-full max-w-[540px] shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="font-extrabold text-lg text-slate-900 font-display">Review Attraction & Accessibility</span>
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
                  Select Review Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { type: "place", label: "Place Review", icon: MapPin, color: "blue" },
                    { type: "route", label: "Route Review", icon: Route, color: "emerald" },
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

              {/* SEARCHABLE ATTRACTION PICKER */}
              <div className="relative">
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Search & Select Destination Attraction
                </label>
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
                  <input
                    type="text"
                    value={selectedAttraction ? selectedAttraction.title : placeSearchInput}
                    onChange={(e) => {
                      setSelectedAttraction(null)
                      setPlaceSearchInput(e.target.value)
                      setPostTitle(e.target.value)
                    }}
                    placeholder="Type to search Haeundae, Gamcheon, Jagalchi..."
                    className="w-full border border-slate-200 rounded-xl py-2.5 pl-10 pr-3 text-xs text-slate-900 outline-none focus:border-blue-500 font-medium bg-slate-50"
                  />
                  {selectedAttraction && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAttraction(null)
                        setPlaceSearchInput("")
                      }}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Autocomplete Dropdown List */}
                {!selectedAttraction && matchingAttractions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                    {matchingAttractions.map(item => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSelectedAttraction(item)
                          setPostTitle(item.title)
                          setPlaceSearchInput(item.title)
                        }}
                        className="p-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 border-b border-slate-100 last:border-none transition-colors"
                      >
                        <img src={item.image} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" />
                        <div>
                          <div className="font-extrabold text-xs text-slate-900">{item.title}</div>
                          <div className="text-[10.5px] text-slate-500">{item.category}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RATING STARS */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Accessibility Score Rating
                </label>
                <div className="flex gap-2 items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setPostRating(star)}
                      className="border-none bg-transparent cursor-pointer p-0.5"
                    >
                      <Star className={`w-6 h-6 ${star <= postRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                    </button>
                  ))}
                  <span className="text-xs font-extrabold text-slate-700 ml-2">{postRating}.0 / 5.0</span>
                </div>
              </div>

              {/* INTERACTIVE ACCESSIBILITY VERIFICATION CHECKLIST */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <label className="block text-xs font-extrabold text-slate-900 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Accessibility Checklist Audit:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {checklistOptions.map(opt => {
                    const isChecked = checklistState[opt.key]
                    const IconComp = opt.icon
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleToggleChecklist(opt.key)}
                        className={`p-2.5 rounded-xl border text-left font-extrabold text-[11px] cursor-pointer transition-all flex items-center gap-2 ${
                          isChecked
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* ATTACH COMPLETED TRIP PLAN SELECTOR */}
              {savedPlans && savedPlans.length > 0 && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-600" /> Attach Completed Travel Plan (Optional)
                  </label>
                  <select
                    value={attachedPlanId}
                    onChange={(e) => setAttachedPlanId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 font-semibold bg-white"
                  >
                    <option value="">No Plan Attached</option>
                    {savedPlans.map(plan => (
                      <option key={plan.id} value={plan.id}>
                        {plan.title} ({plan.selectedDays || 1} Days · {plan.totalStops || 4} Stops)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Review Experience Text */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Review & Experience Feedback
                </label>
                <textarea
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Share details about slope gradient, ramp widths, elevator access, or step-free paths to update our data..."
                  rows="3"
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-900 outline-none focus:border-blue-500 font-medium"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold border-none rounded-2xl py-3.5 text-xs md:text-sm cursor-pointer shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 mt-1"
              >
                <Send className="w-4 h-4" /> Submit Review & Update Map Data
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  )
}
