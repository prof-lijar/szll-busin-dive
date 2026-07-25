import { useState } from "react"
import { useRouter } from "../../components/router/Router"
import {
  BackArrowIcon,
  VoiceOnIcon,
  VoiceOffIcon,
  AlertTriangleIcon,
  NavigationIcon
} from "./Icons"

export default function NavigationScreen({ themeColor }) {
  const { navigate } = useRouter()
  const [voiceOn, setVoiceOn] = useState(true)
  const [arrived, setArrived] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportedBarriers, setReportedBarriers] = useState([])

  const [barrierType, setBarrierType] = useState("Obstacle")
  const [barrierDescription, setBarrierDescription] = useState("")

  const stepsData = [
    {
      id: 0,
      title: "Board Elevator at Station exit",
      instructions: "Take the central elevator at Seomyeon Station exit 12 down to B1 level. Platform width is 110cm.",
      gradient: "Gentle (1.2%)",
      tip: "Elevator call button height is 90cm (Wheelchair height accessible)."
    },
    {
      id: 1,
      title: "Board wheelchair accessible train",
      instructions: "Board Metro Line 2 toward Haeundae. Wheelchair boarding bays are at cars 1-1 and 10-4.",
      gradient: "Level (0.2%)",
      tip: "Mind the gap (approx 5cm). Platform edge is tactile paved."
    },
    {
      id: 2,
      title: "Navigate flat sidewalk route",
      instructions: "Exit at Haeundae station. Use Exit 3 elevator. Follow the flat paved sidewalk for 250m.",
      gradient: "Slight Slope (2.1%)",
      tip: "Watch out for tactile paving indicators on the crosswalk entry."
    },
    {
      id: 3,
      title: "Arrive via Step-free Entrance ramp",
      instructions: "Continue straight to the destination entrance. Use the smooth 1:12 slope ramp on the right side.",
      gradient: "Moderate (4.5%)",
      tip: "Ramp width is 120cm with handrails on both sides."
    }
  ]

  const handleNextStep = () => {
    if (activeStep < stepsData.length - 1) {
      setActiveStep(prev => prev + 1)
    } else {
      setArrived(true)
    }
  }

  const handleReportSubmit = (e) => {
    e.preventDefault()
    if (!barrierDescription.trim()) return

    const newBarrier = {
      id: Date.now(),
      type: barrierType,
      desc: barrierDescription,
      step: activeStep
    }

    setReportedBarriers([newBarrier, ...reportedBarriers])
    setBarrierDescription("")
    setShowReportModal(false)
  }

  return (
    <div className="bg-[#111827] min-h-screen text-white pb-24 md:pb-10 p-4 md:p-8 animate-fadeInUp">
      {/* Top Header */}
      <div className="pt-2 pb-6 flex items-center justify-between border-b border-gray-800 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/main/planner")}
            className="bg-gray-800 hover:bg-gray-700 border-none rounded-full w-10 h-10 flex items-center justify-center cursor-pointer text-white shadow-sm"
          >
            <BackArrowIcon className="w-5 h-5 text-white" />
          </button>
          <div>
            <div className="text-[10px] font-bold text-teal-400 tracking-wider uppercase flex items-center gap-1">
              <NavigationIcon /> Live Accessibility Guidance
            </div>
            <div className="font-extrabold text-lg text-white leading-tight">
              Route Navigation Map
            </div>
          </div>
        </div>

        <button
          onClick={() => setVoiceOn(!voiceOn)}
          className="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl py-2 px-4 text-xs font-bold text-teal-400 cursor-pointer flex items-center gap-2"
        >
          {voiceOn ? <VoiceOnIcon /> : <VoiceOffIcon />}
          <span>{voiceOn ? "Voice Guidance On" : "Voice Off"}</span>
        </button>
      </div>

      {/* DUAL PANE DESKTOP LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Turn Guidance & Actions */}
        <div className="md:col-span-6 flex flex-col gap-6">
          {arrived ? (
            <div className="bg-emerald-950/60 border border-solid border-emerald-500/40 rounded-3xl p-8 text-center animate-fadeInUp">
              <div className="text-5xl mb-4">🎉</div>
              <div className="font-extrabold text-2xl mb-2 text-emerald-400">Destination Reached!</div>
              <div className="text-gray-300 text-sm leading-relaxed mb-6">
                You have arrived safely via the optimal, verified step-free wheelchair path.
              </div>
              <button
                onClick={() => navigate("/main/planner")}
                className="bg-emerald-500 border-none rounded-2xl py-3.5 px-8 text-white font-extrabold text-sm cursor-pointer shadow-lg hover:bg-emerald-600 transition-colors"
              >
                Finish Navigation
              </button>
            </div>
          ) : (
            <div className="bg-gray-800/80 border border-solid border-gray-700 rounded-3xl p-6 flex flex-col gap-5 relative animate-fadeInUp">
              <div className="flex justify-between items-start">
                <span className="bg-blue-600 text-white text-xs font-extrabold py-1 px-3 rounded-full uppercase tracking-wider">
                  Step {activeStep + 1} of {stepsData.length}
                </span>
                <span className="text-xs font-semibold text-gray-400">
                  ETA: {(stepsData.length - activeStep) * 4} mins remaining
                </span>
              </div>

              <p className="text-white text-lg leading-relaxed m-0 font-bold">
                {stepsData[activeStep].instructions}
              </p>

              <div className="bg-sky-950/50 border border-solid border-sky-800/30 rounded-2xl p-4 flex gap-3 items-start">
                <span className="text-xl">💡</span>
                <p className="text-xs text-sky-300 leading-relaxed m-0 font-medium">
                  {stepsData[activeStep].tip}
                </p>
              </div>

              {reportedBarriers.filter(b => b.step === activeStep).map(barrier => (
                <div key={barrier.id} className="bg-rose-950/60 border border-solid border-rose-800/40 rounded-2xl p-4 flex gap-3 items-start">
                  <AlertTriangleIcon className="w-5 h-5 text-rose-500 flex-shrink-0" />
                  <div>
                    <div className="font-bold text-xs text-rose-400">Barrier Alert: {barrier.type}</div>
                    <div className="text-xs text-gray-300 mt-0.5 leading-relaxed">{barrier.desc}</div>
                  </div>
                </div>
              ))}

              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => setShowReportModal(true)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-rose-400 border border-solid border-rose-900/30 rounded-2xl py-3.5 text-xs font-bold cursor-pointer transition-colors"
                >
                  ⚠️ Report Barrier
                </button>
                <button
                  onClick={handleNextStep}
                  className="flex-[2] bg-gradient-to-tr from-blue-600 to-teal-500 border-none rounded-2xl py-3.5 text-white font-extrabold text-sm cursor-pointer shadow-md hover:scale-[1.01] transition-transform text-center"
                >
                  Next Step →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Track Map Canvas */}
        <div className="md:col-span-6">
          <div className="bg-gray-800/80 border border-solid border-gray-700 rounded-3xl p-5 shadow-sm sticky top-24">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Live Path Track</div>
            
            <div className="h-[340px] md:h-[420px] rounded-2xl bg-slate-900 relative flex items-center justify-center border border-solid border-gray-800 shadow-inner overflow-hidden">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute w-[240px] h-[240px] rounded-full border border-teal-500/50 -left-10 -top-10"></div>
                <div className="absolute left-[30%] top-0 bottom-0 w-1 bg-teal-500 rotate-[35deg]"></div>
                <div className="absolute left-[50%] top-0 bottom-0 w-1 bg-teal-500 -rotate-12"></div>
              </div>

              {/* Navigation Track steps */}
              <div className="absolute flex flex-col gap-9 left-10 top-8 items-center">
                {stepsData.map((step, idx) => (
                  <div key={step.id} className="relative flex items-center justify-center w-7 h-7">
                    <div
                      className="rounded-full w-6 h-6 flex items-center justify-center text-xs font-extrabold z-10 transition-colors shadow-md"
                      style={{
                        backgroundColor: idx === activeStep ? "#1A6FEB" : idx < activeStep ? "#10B981" : "#4B5563",
                        color: "white"
                      }}
                    >
                      {idx < activeStep ? "✓" : idx + 1}
                    </div>
                    {idx < stepsData.length - 1 && (
                      <div
                        className="absolute w-[3px] h-11 top-6 left-1/2 -translate-x-1/2"
                        style={{ backgroundColor: idx < activeStep ? "#10B981" : "#4B5563" }}
                      ></div>
                    )}
                  </div>
                ))}
              </div>

              <div className="ml-20 pl-4 text-left">
                <div className="text-xs text-teal-400 font-bold uppercase mb-0.5">Current Track Leg</div>
                <div className="text-lg font-extrabold pr-4 leading-tight">
                  {arrived ? "Destination Reached!" : stepsData[activeStep].title}
                </div>
                {!arrived && (
                  <div className="text-gray-400 text-xs mt-1">
                    Slope gradient: {stepsData[activeStep].gradient}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BARRIER REPORTING MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/65 flex items-center justify-center p-4 z-[999] backdrop-blur-sm animate-fadeInUp">
          <div className="bg-gray-800 text-white rounded-3xl p-6 w-full max-w-[420px] shadow-2xl border border-solid border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <span className="font-extrabold text-lg text-rose-400 flex items-center gap-2">
                <AlertTriangleIcon /> Report Path Barrier
              </span>
              <button
                onClick={() => setShowReportModal(false)}
                className="bg-gray-750 hover:bg-gray-700 border-none rounded-full w-8 h-8 flex items-center justify-center text-white cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="flex flex-col gap-4">
              <div className="text-xs text-gray-400 leading-normal">
                Reporting obstacles helps re-calculate path compatibility scores for wheelchair users.
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase">Obstacle Type</label>
                <div className="flex gap-2">
                  {["Obstacle", "Broken Lift", "Ramp Blocked"].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setBarrierType(t)}
                      className="flex-1 py-2.5 px-1 border border-solid rounded-xl text-center font-bold text-xs cursor-pointer text-white"
                      style={{
                        backgroundColor: barrierType === t ? "#1A6FEB" : "transparent",
                        borderColor: barrierType === t ? "#1A6FEB" : "#4B5563"
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase">Description</label>
                <textarea
                  value={barrierDescription}
                  onChange={(e) => setBarrierDescription(e.target.value)}
                  placeholder="E.g., Construction work blocking the wheelchair ramp; elevator has an out-of-service sign."
                  rows="3"
                  className="w-full bg-slate-900 border border-solid border-gray-700 rounded-xl p-3 text-sm text-white outline-none focus:border-blue-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-rose-600 hover:bg-rose-700 border-none rounded-xl py-3 text-white font-bold text-sm cursor-pointer shadow-md mt-2"
              >
                Report Barrier
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
