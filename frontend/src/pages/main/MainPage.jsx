import { useState, useEffect } from "react"
import { useRouter, Navigate } from "../../components/router/Router"
import MainLayout from "./MainLayout"
import HomeView from "./HomeView"
import ExploreView from "./ExploreView"
import PlannerView from "./PlannerView"
import CommunityView from "./CommunityView"
import GuideView from "./GuideView"
import ProfileView from "./ProfileView"
import DetailView from "./DetailView"
import NavigationScreen from "./NavigationScreen"
import BrochurePlanView from "./BrochurePlanView"

export default function MainPage() {
  const { path } = useRouter()

  // DEFAULT MOCK BUCKET LIST ITEMS
  const defaultBucketList = [
    {
      id: 1,
      title: "Haeundae Beach Boardwalk",
      category: "Beach · Haeundae",
      rating: "4.9",
      reviews: "1,245",
      distance: "2.1 km",
      time: "12 min",
      accessibility: 98,
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=600&h=420&fit=crop&auto=format",
      badges: ["100% Step-Free", "Beach Wheelchair"],
      coords: [35.1587, 129.1604]
    },
    {
      id: 2,
      title: "Gamcheon Culture Village",
      category: "Culture · Saha",
      rating: "4.7",
      reviews: "890",
      distance: "5.8 km",
      time: "20 min",
      accessibility: 86,
      image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=600&h=420&fit=crop&auto=format",
      badges: ["Paved Routes", "Elevator Gallery"],
      coords: [35.0975, 129.0106]
    },
    {
      id: 3,
      title: "Café Momos Flagship",
      category: "Café · Oncheonjang",
      rating: "4.8",
      reviews: "412",
      distance: "0.8 km",
      time: "5 min",
      accessibility: 100,
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=600&h=420&fit=crop&auto=format",
      badges: ["Step-Free Entry", "Braille Menu"],
      coords: [35.1550, 129.1550]
    }
  ]

  // GLOBAL BUCKET LIST STATE WITH LOCALSTORAGE PERSISTENCE
  const [bucketList, setBucketList] = useState(() => {
    try {
      const saved = localStorage.getItem("szll_bucket_list")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      console.error(e)
    }
    return defaultBucketList
  })

  useEffect(() => {
    try {
      localStorage.setItem("szll_bucket_list", JSON.stringify(bucketList))
    } catch (e) {
      console.error(e)
    }
  }, [bucketList])

  const handleToggleBucketList = (place) => {
    setBucketList((prev) => {
      const alreadyInList = prev.some((p) => p.id === place.id)
      if (alreadyInList) {
        return prev.filter((p) => p.id !== place.id)
      } else {
        return [...prev, place]
      }
    })
  }

  const handleClearBucketList = () => {
    setBucketList([])
  }

  // SAVED TRAVEL PLANS STATE WITH LOCALSTORAGE PERSISTENCE
  const [savedPlans, setSavedPlans] = useState(() => {
    try {
      const saved = localStorage.getItem("szll_saved_plans")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      console.error(e)
    }
    return []
  })

  const [activeSavedPlan, setActiveSavedPlan] = useState(() => {
    try {
      const saved = localStorage.getItem("szll_active_plan")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === "object") return parsed
      }
    } catch (e) {
      console.error(e)
    }
    return null
  })

  useEffect(() => {
    try {
      localStorage.setItem("szll_saved_plans", JSON.stringify(savedPlans))
    } catch (e) {
      console.error(e)
    }
  }, [savedPlans])

  useEffect(() => {
    try {
      if (activeSavedPlan) {
        localStorage.setItem("szll_active_plan", JSON.stringify(activeSavedPlan))
      }
    } catch (e) {
      console.error(e)
    }
  }, [activeSavedPlan])

  const handleSavePlan = (planToSave) => {
    setSavedPlans((prev) => [planToSave, ...prev])
  }

  const handleDeleteSavedPlan = (planId) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId))
    if (activeSavedPlan?.id === planId) {
      setActiveSavedPlan(null)
    }
  }

  const handleLoadSavedPlan = (plan) => {
    setActiveSavedPlan(plan)
  }

  // ACCESSIBILITY TRAVEL PROFILE STATE
  const [profile, setProfile] = useState({
    name: "Ji-Su Lee",
    location: "Busan",
    memberSince: "2024",
    stats: [
      ["12", "Trips"],
      ["48", "Places"],
      ["34", "Reviews"]
    ],
    indicators: {
      wheelchair: true,
      parking: true,
      elevator: true,
      transit: false,
      braille: false,
      audio: false
    }
  })

  const handleUpdateProfile = (updatedIndicators) => {
    setProfile(prev => ({
      ...prev,
      indicators: updatedIndicators,
      stats: [
        [prev.stats[0][0], prev.stats[0][1]],
        [(parseInt(prev.stats[1][0]) + 1).toString(), prev.stats[1][1]],
        [prev.stats[2][0], prev.stats[2][1]]
      ]
    }))
  }

  // ACCESSIBILITY STYLE TOKENS
  const themeColor = {
    blue: "#1A6FEB",
    blueLight: "#E8F1FE",
    coral: "#FF6347",
    coralLight: "#FFF0ED",
    teal: "#0D9488",
    tealLight: "#CCFBF1",
    gold: "#D97706",
    purple: "#7C3AED",
    green: "#059669",
    bg: "#F5F7FF",
    card: "#FFFFFF",
    text: "#111827",
    muted: "#6B7280",
    border: "rgba(0,0,0,0.07)"
  }

  // MOCK DATASETS
  const banners = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1709320857311-b2d3c8ed666d?w=800&h=520&fit=crop&auto=format",
      tag: "Featured",
      title: "Haeundae Beach Festival",
      subtitle: "Jul 28–Aug 3 · Fully accessible beachfront",
      badge: "♿ 100% Barrier-Free",
      cta: "Explore Now"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1708957472625-53d23195e40a?w=800&h=520&fit=crop&auto=format",
      tag: "Scenic",
      title: "Busan Waterfront Walk",
      subtitle: "Panoramic views · Smooth paved paths",
      badge: "♿ Step-Free Route",
      cta: "Plan Visit"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=800&h=520&fit=crop&auto=format",
      tag: "Foodie",
      title: "Jagalchi Market Tour",
      subtitle: "Fresh seafood · Accessible stalls",
      badge: "♿ Accessible Paths",
      cta: "See Itinerary"
    }
  ]

  const quickActions = [
    { icon: "✨", label: "AI Planner", bg: "#FFF0ED", iconBg: "#FF6347", page: "planner" },
    { icon: "🗺️", label: "Explore", bg: "#E8F1FE", iconBg: "#1A6FEB", page: "explore" },
    { icon: "🎉", label: "Events", bg: "#EDE9FE", iconBg: "#7C3AED", page: "explore" },
    { icon: "🏄", label: "Activities", bg: "#D1FAE5", iconBg: "#059669", page: "explore" },
    { icon: "👥", label: "Community", bg: "#FEF3C7", iconBg: "#D97706", page: "community" },
    { icon: "❤️", label: "Favorites", bg: "#FCE7F3", iconBg: "#DB2777", page: "profile" },
    { icon: "📍", label: "Nearby", bg: "#CCFBF1", iconBg: "#0D9488", page: "explore" },
    { icon: "⚙️", label: "Settings", bg: "#F3F4F6", iconBg: "#6B7280", page: "profile" }
  ]

  const vibes = [
    { emoji: "🌊", label: "Coastal Chill" },
    { emoji: "🏖️", label: "Beach Relax" },
    { emoji: "🎨", label: "Art & Culture" },
    { emoji: "☕", label: "Cafe Hopping" },
    { emoji: "🍜", label: "Foodie Hunt" },
    { emoji: "🌿", label: "Nature Escape" },
    { emoji: "🛍️", label: "Shopping" },
    { emoji: "🌅", label: "Sunset Spots" },
    { emoji: "👨‍👩‍👧", label: "Family Fun" },
    { emoji: "🏔️", label: "Scenic Views" }
  ]

  const places = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=400&h=280&fit=crop&auto=format",
      title: "Haeundae Beach Boardwalk",
      category: "Beach",
      rating: 4.9,
      distance: "2.1 km",
      time: "12",
      accessibility: 98,
      vibeIndex: 1,
      coords: [35.1587, 129.1604],
      description: "Korea's most popular beach features a 1.5 km fully accessible boardwalk, complimentary beach wheelchairs, and accessible restrooms every 200m.",
      badges: ["Boardwalk", "Beach WC", "Lift Access", "Parking"],
      entranceDetail: "Level threshold boardwalk entry directly from the beach square.",
      elevatorDetail: "Public elevators available to the top observation platform deck.",
      restroomDetail: "Wheelchair-accessible public restrooms every 200 meters.",
      parkingDetail: "6 dedicated blue-marked accessible parking bays near the main gate."
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1595687973201-0095ff7a302e?w=400&h=280&fit=crop&auto=format",
      title: "Gamcheon Culture Village",
      category: "Culture",
      rating: 4.7,
      distance: "5.8 km",
      time: "20",
      accessibility: 86,
      vibeIndex: 2,
      coords: [35.0975, 129.0106],
      description: "Busan's iconic colorful hillside village with art installations and a curated accessible path through the key murals and sculptures.",
      badges: ["Paved Paths", "Shuttle Bus", "Rest Areas"],
      entranceDetail: "Steeper entry ramps, step-free access from the primary bus depot.",
      elevatorDetail: "Scenic lift accessible up to the top visual art gallery.",
      restroomDetail: "Accessible restrooms available at the primary information bureau.",
      parkingDetail: "Drop-off bay at the main village gateway plaza."
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=400&h=280&fit=crop&auto=format",
      title: "Café Momos Flagship",
      category: "Café",
      rating: 4.8,
      distance: "0.8 km",
      time: "5",
      accessibility: 100,
      vibeIndex: 3,
      coords: [35.1550, 129.1550],
      description: "Award-winning fully accessible café with step-free entrance, wide aisles, height-adjustable tables, and braille menus.",
      badges: ["Step-Free", "Wide Aisles", "Braille Menu", "Quiet Hours"],
      entranceDetail: "Zero-step flat sliding double-glass entry doors.",
      elevatorDetail: "Single-level building layout with step-free terrace paths.",
      restroomDetail: "Large handicap-accessible stall with grab bar supports.",
      parkingDetail: "Valet drop-off service, smooth surface adjacent parking lot."
    },
    {
      id: 4,
      image: "https://images.unsplash.com/photo-1779233106518-98bb34a1d66b?w=400&h=280&fit=crop&auto=format",
      title: "Dongbaekseom Coastal Park",
      category: "Nature",
      rating: 4.6,
      distance: "3.2 km",
      time: "14",
      accessibility: 92,
      vibeIndex: 5,
      coords: [35.1520, 129.1510],
      description: "Beautiful island connected by a causeway with a flat circular walking path offering panoramic views of Haeundae Bay.",
      badges: ["Flat Path", "Scenic Views", "Accessible Parking"],
      entranceDetail: "Flat paved wooden path extending throughout the scenic island loop.",
      elevatorDetail: "No elevators needed, step-free pathway leads to APEC Nurimaru house.",
      restroomDetail: "Accessible public toilets near the primary lighthouse deck.",
      parkingDetail: "4 accessible parking spots directly by the park gate entrance."
    },
    {
      id: 5,
      image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=600&h=380&fit=crop&auto=format",
      title: "BIFF Square Cultural Alley",
      category: "Culture",
      rating: 4.7,
      distance: "4.2 km",
      time: "18",
      accessibility: 89,
      vibeIndex: 2,
      coords: [35.0990, 129.0280],
      description: "Famous cinema street with flat paved walkways, low food stalls, and tactile navigation paths.",
      badges: ["Step-free paths", "Low food stalls", "Braille map"],
      entranceDetail: "Level thresholds flat cinema walkway entrances.",
      elevatorDetail: "No stairs required, smooth shopping paths.",
      restroomDetail: "Wheelchair public restrooms adjacent to main cinema theater.",
      parkingDetail: "2 blue marked accessibility zones near Jagalchi gate entry."
    },
    {
      id: 6,
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=600&h=340&fit=crop&auto=format",
      title: "Sky Café Rooftop",
      category: "Café",
      rating: 4.8,
      distance: "1.1 km",
      time: "8",
      accessibility: 95,
      vibeIndex: 3,
      coords: [35.1570, 129.1630],
      description: "Rooftop café with direct elevator access, wide tables, induction loops, and handicap stalls.",
      badges: ["Lift Access", "Wide tables", "Induction loop"],
      entranceDetail: "Flat entrance thresholds directly from building elevator exit.",
      elevatorDetail: "Double side spacious building elevators with audio floor notifications.",
      restroomDetail: "Wheelchair toilet located adjacent to cash register counter.",
      parkingDetail: "Underground parking garage with 3 handicap bays."
    }
  ]

  const alternatePlaces = [
    {
      title: "BIFF Square",
      category: "Culture",
      distance: "4.2 km",
      badges: ["Step-free paths", "Low food stalls", "Braille map"],
      image: "https://images.unsplash.com/photo-1768006240774-1e40deba1598?w=600&h=380&fit=crop&auto=format"
    },
    {
      title: "Sky Café Rooftop",
      category: "Café",
      distance: "1.1 km",
      badges: ["Lift Access", "Wide tables", "Induction loop"],
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=600&h=340&fit=crop&auto=format"
    },
    {
      title: "Taejongdae Park",
      category: "Nature",
      distance: "11 km",
      badges: ["Accessible tram", "Wheelchair loan", "Rest stops"],
      image: "https://images.unsplash.com/photo-1779233106518-98bb34a1d66b?w=400&h=280&fit=crop&auto=format"
    }
  ]

  const initialTimeline = [
    {
      time: "09:00",
      duration: "2 hrs",
      place: "Gamcheon Culture Village",
      type: "Culture",
      color: "#7C3AED",
      emoji: "🎨",
      checks: ["Wheelchair-accessible entrance", "Curated paved pathway loop", "Accessible restrooms on-site"],
      transport: "🚌 Bus 1-1 from Seomyeon Stn."
    },
    {
      time: "11:30",
      duration: "1.5 hrs",
      place: "Busan Museum of Modern Art",
      type: "Museum",
      color: "#1A6FEB",
      emoji: "🏛️",
      checks: ["Elevator access to all floors", "Audio guides available", "Tactile maps at entrance"],
      transport: "🚶 5 min walk from prev. stop"
    },
    {
      time: "13:00",
      duration: "1 hr",
      place: "Café Momos — Accessible Lunch",
      type: "Café",
      color: "#059669",
      emoji: "☕",
      checks: ["Step-free entrance & wide aisles", "Height-adjustable seating", "Braille & large-print menu"],
      transport: "🚶 3 min walk"
    },
    {
      time: "14:30",
      duration: "2 hrs",
      place: "Haeundae Beach Boardwalk",
      type: "Beach",
      color: "#0D9488",
      emoji: "🏖️",
      checks: ["1.5 km paved accessible boardwalk", "Free beach wheelchair rental", "Shaded rest pavilions every 300m"],
      transport: "🚇 Metro Line 2 → Haeundae"
    },
    {
      time: "17:00",
      duration: "1.5 hrs",
      place: "Dongbaekseom Sunset Walk",
      type: "Nature",
      color: "#D97706",
      emoji: "🌅",
      checks: ["Flat circular coastal path", "Panoramic bay viewpoints", "Accessible parking at entrance"],
      transport: "🚕 10 min taxi from Beach"
    }
  ]

  const initialFeed = [
    {
      id: 1,
      user: "Ji-Yeon Park",
      avatar: "JY",
      avatarColor: "#1A6FEB",
      time: "2h ago",
      content: "Just completed the Haeundae to Dongbaekseom route! 🏖️ The new boardwalk extension is completely smooth the whole way. Beach wheelchairs are free — no booking needed. Staff were incredibly helpful too!",
      image: "https://images.unsplash.com/photo-1709320857311-b2d3c8ed666d?w=600&h=340&fit=crop&auto=format",
      likes: 48,
      comments: 12,
      badge: "♿ Verified Route",
      badgeColor: "#059669"
    },
    {
      id: 2,
      user: "Min-Soo Kim",
      avatar: "MK",
      avatarColor: "#0D9488",
      time: "5h ago",
      content: "Hidden gem alert! ☕ Café Sol in Seomyeon has a beautiful garden terrace, smooth ramp, generous table spacing, and the most welcoming staff. Perfect for wheelchair users.",
      image: "https://images.unsplash.com/photo-1629448936857-698135440b4c?w=600&h=340&fit=crop&auto=format",
      likes: 73,
      comments: 21,
      badge: "🏆 Hidden Gem",
      badgeColor: "#D97706"
    },
    {
      id: 3,
      user: "Sarah Chen",
      avatar: "SC",
      avatarColor: "#FF6347",
      time: "1d ago",
      content: "Gamcheon tip: take the shuttle from the bottom entrance — the main art path is fully paved! The top viewpoint has a lift. Sunset from there is absolutely unforgettable 🌅",
      image: "https://images.unsplash.com/photo-1682274515056-d321cf2313b1?w=600&h=340&fit=crop&auto=format",
      likes: 156,
      comments: 34,
      badge: "💡 Local Tip",
      badgeColor: "#7C3AED"
    }
  ]

  const achievements = [
    { icon: "🏆", label: "Pioneer", desc: "First accessible route shared" },
    { icon: "🗺️", label: "Explorer", desc: "10+ places visited" },
    { icon: "⭐", label: "Reviewer", desc: "5 accessibility reviews posted" },
    { icon: "🤝", label: "Helper", desc: "Assisted 20+ travelers" }
  ]

  const categories = ["All", "Attractions", "Food", "Cafés", "Nature", "Shopping", "Events"]

  // ROUTE RESOLVER
  const renderViewContent = () => {
    if (path === "/main" || path === "/main/") {
      return <Navigate to="/main/home" />
    }

    if (path === "/main/guide") {
      return <GuideView themeColor={themeColor} />
    }

    if (path === "/main/home") {
      return (
        <HomeView
          themeColor={themeColor}
          places={places}
          vibes={vibes}
          banners={banners}
          quickActions={quickActions}
          bucketList={bucketList}
          onToggleBucketList={handleToggleBucketList}
          savedPlans={savedPlans}
        />
      )
    }

    if (path === "/main/explore") {
      return (
        <ExploreView
          themeColor={themeColor}
          places={places}
          categories={categories}
          bucketList={bucketList}
          onToggleBucketList={handleToggleBucketList}
        />
      )
    }

    if (path === "/main/planner") {
      return (
        <PlannerView
          themeColor={themeColor}
          initialTimeline={initialTimeline}
          alternatePlaces={alternatePlaces}
          bucketList={bucketList}
          onToggleBucketList={handleToggleBucketList}
          onSavePlan={handleSavePlan}
          onClearBucketList={handleClearBucketList}
          activeSavedPlan={activeSavedPlan}
        />
      )
    }

    if (path === "/main/brochure") {
      return (
        <BrochurePlanView
          activeSavedPlan={activeSavedPlan}
          themeColor={themeColor}
          onEditPlan={handleLoadSavedPlan}
        />
      )
    }

    if (path === "/main/community") {
      return (
        <CommunityView
          initialFeed={initialFeed}
          themeColor={themeColor}
          places={places}
          savedPlans={savedPlans}
        />
      )
    }

    if (path === "/main/profile") {
      return (
        <ProfileView
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          themeColor={themeColor}
          achievements={achievements}
        />
      )
    }

    if (path.startsWith("/main/place/")) {
      return (
        <DetailView
          places={places}
          themeColor={themeColor}
          bucketList={bucketList}
          onToggleBucketList={handleToggleBucketList}
        />
      )
    }

    if (path === "/main/navigation") {
      return (
        <NavigationScreen
          themeColor={themeColor}
        />
      )
    }

    return <Navigate to="/main/home" />
  }

  return (
    <MainLayout
      bucketList={bucketList}
      onToggleBucketList={handleToggleBucketList}
      savedPlans={savedPlans}
      onDeleteSavedPlan={handleDeleteSavedPlan}
      onLoadPlan={handleLoadSavedPlan}
      onClearActivePlan={() => setActiveSavedPlan(null)}
    >
      {renderViewContent()}
    </MainLayout>
  )
}
