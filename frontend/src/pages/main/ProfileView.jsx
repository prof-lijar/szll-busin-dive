import { useState } from "react"
import {
  NextArrowIcon,
  EntranceIcon,
  ElevatorIcon,
  ParkingIcon,
  TransitIcon,
  VisualAidIcon,
  AwardIcon,
  SparklesIcon
} from "./Icons"

export default function ProfileView({ profile, onUpdateProfile, themeColor, achievements }) {
  const [showEditModal, setShowEditModal] = useState(false)
  
  const [wheelchair, setWheelchair] = useState(profile.indicators.wheelchair)
  const [parking, setParking] = useState(profile.indicators.parking)
  const [elevator, setElevator] = useState(profile.indicators.elevator)
  const [transit, setTransit] = useState(profile.indicators.transit)
  const [braille, setBraille] = useState(profile.indicators.braille || false)
  const [audio, setAudio] = useState(profile.indicators.audio || false)

  const handleSave = (e) => {
    e.preventDefault()
    onUpdateProfile({
      wheelchair,
      parking,
      elevator,
      transit,
      braille,
      audio
    })
    setShowEditModal(false)
  }

  const getAIInsightText = () => {
    const active = []
    if (wheelchair) active.push("Wheelchair-friendly paths")
    if (parking) active.push("Accessible Parking spots")
    if (elevator) active.push("Elevator lifts")
    if (transit) active.push("Accessible public transport")
    if (braille) active.push("Braille signage")
    if (audio) active.push("Audio guides")

    if (active.length === 0) {
      return "Configure your Accessibility Profile to get personalized recommendations and matches in Busan."
    }

    const count = active.length
    const score = Math.min(100, 75 + count * 4)

    return `Based on your profile settings (${active.slice(0, 3).join(", ")}${active.length > 3 ? "..." : ""}), Haeundae Beach and Gamcheon Village are your top matches this weekend. Accessibility compatibility score: ${score}%.`
  }

  return (
    <div className="pb-24 md:pb-10 p-4 md:p-8 animate-fadeInUp">
      {/* Profile Header Banner */}
      <div className="bg-gradient-to-tr from-blue-600 to-teal-500 p-8 md:p-10 rounded-3xl text-center relative overflow-hidden text-white shadow-md mb-6">
        <div className="absolute -right-10 -top-10 w-[180px] h-[180px] rounded-full bg-white/6"></div>
        <div className="w-24 h-24 rounded-full bg-white/95 mx-auto mb-4 flex items-center justify-center text-4xl shadow-lg border border-white text-gray-800 font-extrabold">
          JS
        </div>
        <div className="text-2xl font-extrabold leading-none">{profile.name}</div>
        <div className="text-white/80 text-sm mt-2">{profile.location} · Member since {profile.memberSince}</div>
        
        {/* Stats Row */}
        <div className="flex justify-center gap-10 mt-6 pt-4 border-t border-white/15 max-w-sm mx-auto">
          {profile.stats.map(([num, label]) => (
            <div key={label} className="text-center">
              <div className="text-2xl font-extrabold leading-none">{num}</div>
              <div className="text-white/75 text-xs mt-1 font-medium">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* DUAL COLUMN RESPONSIVE LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Accessibility Indicators & AI Insight */}
        <div className="md:col-span-7 flex flex-col gap-6">
          
          {/* Accessibility Profile Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="font-extrabold text-base text-gray-900">Accessibility Profile</div>
                <div className="text-xs text-gray-500 mt-0.5">Active criteria used for travel matching</div>
              </div>
              <button
                onClick={() => {
                  setWheelchair(profile.indicators.wheelchair)
                  setParking(profile.indicators.parking)
                  setElevator(profile.indicators.elevator)
                  setTransit(profile.indicators.transit)
                  setBraille(profile.indicators.braille || false)
                  setAudio(profile.indicators.audio || false)
                  setShowEditModal(true)
                }}
                className="bg-blue-50 border-none rounded-full py-1.5 px-4 text-blue-600 font-bold text-xs cursor-pointer hover:bg-blue-100 transition-colors"
              >
                Edit Profile
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: <EntranceIcon className="w-6 h-6 text-blue-600" />, label: "Wheelchair", on: wheelchair },
                { icon: <ParkingIcon className="w-6 h-6 text-blue-600" />, label: "Parking", on: parking },
                { icon: <ElevatorIcon className="w-6 h-6 text-blue-600" />, label: "Elevator", on: elevator },
                { icon: <TransitIcon className="w-6 h-6 text-blue-600" />, label: "Transit", on: transit }
              ].map((ind) => (
                <div
                  key={ind.label}
                  className="rounded-2xl p-4 text-center border border-solid transition-all flex flex-col items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: ind.on ? themeColor.blueLight : "#F9FAFB",
                    borderColor: ind.on ? `${themeColor.blue}25` : "#F3F4F6"
                  }}
                >
                  <div className="mb-0.5">{ind.icon}</div>
                  <div
                    className="text-xs font-bold"
                    style={{ color: ind.on ? themeColor.blue : "#9CA3AF" }}
                  >
                    {ind.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insight matching banner */}
          <div
            className="bg-white rounded-3xl p-6 shadow-sm border border-solid border-sky-100 flex gap-4 items-start"
            style={{ background: `linear-gradient(135deg, ${themeColor.blue}10 0%, ${themeColor.teal}10 100%)` }}
          >
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-base text-blue-600 mb-1">AI Recommendation Insight</div>
              <div className="text-sm text-gray-700 leading-relaxed font-medium">
                {getAIInsightText()}
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Achievements & Options */}
        <div className="md:col-span-5 flex flex-col gap-6">
          
          {/* Achievements Grid section */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="font-extrabold text-base text-gray-900 mb-4 flex items-center gap-2">
              <AwardIcon className="w-5 h-5 text-amber-500" /> Achievements
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.map((ach) => (
                <div key={ach.label} className="bg-amber-50/60 border border-solid border-amber-100 rounded-2xl p-3.5 flex items-center gap-3">
                  <div className="text-2xl flex-shrink-0">{ach.icon}</div>
                  <div>
                    <div className="font-bold text-xs text-gray-900 leading-tight">{ach.label}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5 leading-tight">{ach.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Menu List */}
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
            {[
              { icon: "❤️", label: "Saved Trips", color: "#DB2777" },
              { icon: "📍", label: "Favorite Places", color: themeColor.gold },
              { icon: "💬", label: "My Reviews", color: themeColor.blue },
              { icon: "🔔", label: "Notifications", color: themeColor.purple },
              { icon: "🔒", label: "Privacy & Settings", color: "#6B7280" }
            ].map((item, idx, arr) => (
              <button
                key={item.label}
                className="w-full bg-none border-none py-4 px-6 flex items-center gap-4 cursor-pointer text-left hover:bg-gray-50 transition-colors"
                style={{ borderBottom: idx < arr.length - 1 ? "1px solid #F3F4F6" : "none" }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-base"
                  style={{ backgroundColor: `${item.color}14` }}
                >
                  {item.icon}
                </div>
                <span className="flex-1 font-bold text-sm text-gray-800">{item.label}</span>
                <NextArrowIcon />
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* EDIT PROFILE MODAL DIALOG */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/55 flex items-center justify-center p-4 z-[999] backdrop-blur-sm animate-fadeInUp">
          <div className="bg-white rounded-3xl p-6 w-full max-w-[420px] shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <span className="font-extrabold text-lg text-gray-900">Edit Mobility Profile</span>
              <button
                onClick={() => setShowEditModal(false)}
                className="bg-gray-100 hover:bg-gray-200 border-none rounded-full w-8 h-8 flex items-center justify-center text-gray-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div className="text-xs text-gray-500 leading-normal">
                Select features and aids to personalize your accessibility criteria and matches score calculations.
              </div>

              <div className="flex flex-col gap-3">
                {[
                  { id: "wc", label: "Wheelchair Step-free entry", state: wheelchair, setter: setWheelchair, icon: <EntranceIcon className="w-5 h-5" /> },
                  { id: "pk", label: "Accessible Parking slots", state: parking, setter: setParking, icon: <ParkingIcon className="w-5 h-5" /> },
                  { id: "el", label: "Elevators to all floors", state: elevator, setter: setElevator, icon: <ElevatorIcon className="w-5 h-5" /> },
                  { id: "tr", label: "Accessible Public Transit guide", state: transit, setter: setTransit, icon: <TransitIcon className="w-5 h-5" /> },
                  { id: "br", label: "Braille translation signs", state: braille, setter: setBraille, icon: <VisualAidIcon className="w-5 h-5" /> },
                  { id: "au", label: "Audio guidance systems", state: audio, setter: setAudio, icon: "🦻" }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => opt.setter(!opt.state)}
                    className="border border-solid rounded-xl p-3 flex items-center gap-3 cursor-pointer text-left transition-colors"
                    style={{
                      backgroundColor: opt.state ? themeColor.blueLight : "white",
                      borderColor: opt.state ? themeColor.blue : "#E5E7EB"
                    }}
                  >
                    <span className="text-blue-600">{opt.icon}</span>
                    <span className="flex-1 font-semibold text-xs text-gray-800">{opt.label}</span>
                    <span
                      className="w-5 h-5 rounded border border-solid border-gray-300 flex items-center justify-center text-xs font-bold text-white transition-colors"
                      style={{
                        backgroundColor: opt.state ? themeColor.blue : "white",
                        borderColor: opt.state ? themeColor.blue : "#D1D5DB"
                      }}
                    >
                      {opt.state ? "✓" : ""}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="bg-blue-600 border-none rounded-xl py-3 text-white font-bold text-sm cursor-pointer shadow hover:bg-blue-700 transition-colors mt-2"
              >
                Save Settings
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
