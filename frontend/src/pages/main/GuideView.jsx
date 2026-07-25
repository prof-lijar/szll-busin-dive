import { useState, useRef, useEffect } from "react"
import { useRouter } from "../../components/router/Router"
import {
  Send,
  Sparkles,
  Bot,
  User,
  ArrowRight,
  CheckCircle2
} from "lucide-react"

export default function GuideView() {
  const { navigate } = useRouter()
  const messagesEndRef = useRef(null)

  const [inputQuery, setInputQuery] = useState("")
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)

  // PRESET QUICK QUESTION CHIPS
  const quickQuestions = [
    { label: "🏖️ Free Beach Wheelchairs?", query: "Which Busan beaches offer free beach wheelchair rentals?" },
    { label: "🚌 Low-Floor Bus #1003?", query: "How accessible is low-floor bus #1003 to Haeundae?" },
    { label: "🦀 Step-Free Jagalchi Seafood?", query: "Where is step-free seafood dining at Jagalchi Market?" },
    { label: "🎨 Gamcheon Village Elevator?", query: "Is Gamcheon Culture Village accessible for wheelchairs?" }
  ]

  // AUTO SCROLL TO BOTTOM ON NEW MESSAGE
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  // SIMULATED BOOGI AI RESPONSES
  const getBoogiAIResponse = (userText) => {
    const textLower = userText.toLowerCase()
    
    if (textLower.includes("beach") || textLower.includes("wheelchair") || textLower.includes("rental")) {
      return {
        text: "Great news! Haeundae Beach and Gwangalli Beach both offer FREE motorized & manual beach wheelchair rentals from June to October! The entire Haeundae Boardwalk is 100% step-free (1.5 km long) with shaded rest pavilions every 300 meters.",
        suggestedPlaces: [
          { title: "Haeundae Beach Boardwalk", accessibility: 98, route: "/main/place/1" },
          { title: "Gwangalli Ocean Promenade", accessibility: 95, route: "/main/place/4" }
        ]
      }
    }

    if (textLower.includes("bus") || textLower.includes("1003") || textLower.includes("transit") || textLower.includes("transport")) {
      return {
        text: "Busan Express Bus #1003 features low-floor electric buses equipped with automated wheelchair ramps! It connects Busan Station directly to Seomyeon and Haeundae Beach. Wheelchair tie-down spaces and visual/audio stop announcements are standard.",
        suggestedPlaces: [
          { title: "Busan Central Transit Hub", accessibility: 94, route: "/main/explore" }
        ]
      }
    }

    if (textLower.includes("jagalchi") || textLower.includes("seafood") || textLower.includes("food") || textLower.includes("eating") || textLower.includes("restaurant")) {
      return {
        text: "For Jagalchi Market, enter through Gate 4! It features an automated wide ramp and an elevator taking you straight to the 2nd-floor step-free dining hall with low counter seating and accessible restrooms.",
        suggestedPlaces: [
          { title: "Jagalchi Accessible Seafood Grill", accessibility: 92, route: "/main/place/5" },
          { title: "Café Momos Flagship", accessibility: 100, route: "/main/place/3" }
        ]
      }
    }

    if (textLower.includes("gamcheon") || textLower.includes("village") || textLower.includes("culture")) {
      return {
        text: "Gamcheon Culture Village has made huge accessibility upgrades! While some hillside alleys have stairs, the Main Entrance Art Center & Glass Gallery features an elevator and flat paved panoramic viewing decks for manual & power wheelchairs.",
        suggestedPlaces: [
          { title: "Gamcheon Culture Village", accessibility: 86, route: "/main/place/2" }
        ]
      }
    }

    return {
      text: `I've analyzed your request regarding "${userText}". All recommended destinations in Busan are audited for step-free access, elevator dimensions, and ramp slopes with real traveler reviews!`,
      suggestedPlaces: [
        { title: "Haeundae Beach Boardwalk", accessibility: 98, route: "/main/place/1" },
        { title: "Café Momos Flagship", accessibility: 100, route: "/main/place/3" }
      ]
    }
  }

  // HANDLE SEND MESSAGE
  const handleSendMessage = (textToSend) => {
    const query = textToSend || inputQuery
    if (!query.trim()) return

    const userMsg = {
      id: Date.now(),
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: query
    }

    setMessages(prev => [...prev, userMsg])
    setInputQuery("")
    setIsTyping(true)

    setTimeout(() => {
      const response = getBoogiAIResponse(query)
      const boogiMsg = {
        id: Date.now() + 1,
        sender: "boogi",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: response.text,
        suggestedPlaces: response.suggestedPlaces
      }
      setMessages(prev => [...prev, boogiMsg])
      setIsTyping(false)
    }, 500)
  }

  return (
    <div className="pb-24 md:pb-12 max-w-[800px] mx-auto min-h-[85vh] flex flex-col justify-between relative px-4">
      
      {/* AMBIENT BACKGROUND GLOW */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* TOP SECTION: CENTER BOOGI MASCOT & HEADLINE */}
      <div className="w-full flex flex-col items-center text-center pt-4 relative z-10">
        
        {/* CENTER BOOGI MASCOT PICTURE */}
        <div className="relative mb-5">
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-white p-1.5 shadow-md border-2 border-white flex items-center justify-center overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop&auto=format"
              alt="Boogi Busan Mascot"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="absolute bottom-0 right-0 bg-emerald-500 text-white rounded-full p-1 border-2 border-white shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight mb-4 font-display">
          What would you like to explore in Busan?
        </h1>

        {/* PRESET QUICK QUESTION CHIPS */}
        <div className="flex flex-wrap justify-center items-center gap-2 max-w-xl mb-6">
          {quickQuestions.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSendMessage(item.query)}
              className="bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-200 text-slate-700 font-extrabold rounded-2xl px-3.5 py-1.5 text-xs cursor-pointer transition-all shadow-2xs flex items-center gap-1"
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* MIDDLE SECTION: OPEN CHAT MESSAGES STREAM (NOT INSIDE A CARD) */}
      <div className="flex-1 w-full flex flex-col gap-4 py-4 relative z-10">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 max-w-[85%] ${
              msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-2xl flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-xs ${
                msg.sender === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gradient-to-tr from-blue-500 to-teal-500 text-white"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className="flex flex-col gap-2">
              <div
                className={`p-4 rounded-3xl text-xs md:text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-tr-xs shadow-sm font-medium"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs font-medium"
                }`}
              >
                {msg.text}
              </div>

              {/* Attached Suggested Places */}
              {msg.suggestedPlaces && (
                <div className="flex flex-col gap-2 mt-1">
                  {msg.suggestedPlaces.map((place, i) => (
                    <div
                      key={i}
                      onClick={() => navigate(place.route)}
                      className="bg-white hover:bg-blue-50/50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3 cursor-pointer shadow-2xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                          ♿
                        </div>
                        <div>
                          <div className="font-extrabold text-xs text-slate-900">{place.title}</div>
                          <div className="text-[10px] text-emerald-600 font-extrabold mt-0.5">
                            {place.accessibility}% Verified Accessible
                          </div>
                        </div>
                      </div>

                      <div className="text-blue-600 font-bold text-xs flex items-center gap-1">
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <span className={`text-[10px] text-slate-400 font-bold px-1 ${
                msg.sender === "user" ? "text-right" : "text-left"
              }`}>
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-3 mr-auto">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-blue-500 to-teal-500 text-white flex items-center justify-center text-xs shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-3xl rounded-tl-xs px-4 py-2.5 text-xs text-slate-500 font-bold flex items-center gap-2 shadow-2xs">
              <span>Boogi is responding…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* BOTTOM SECTION: ALWAYS FIXED CHAT INPUT TEXT BAR */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSendMessage()
        }}
        className="sticky bottom-4 z-40 bg-white/95 backdrop-blur-md p-2.5 rounded-3xl border border-slate-200 shadow-xl flex items-center gap-2 w-full mt-auto"
      >
        <div className="relative flex-1 flex items-center bg-slate-50 rounded-2xl px-4 py-3 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <Bot className="w-4.5 h-4.5 text-blue-600 mr-2.5 flex-shrink-0" />
          <input
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask Boogi anything about barrier-free travel in Busan…"
            className="border-none outline-none w-full text-xs md:text-sm text-slate-800 bg-transparent font-medium"
          />
        </div>

        <button
          type="submit"
          disabled={!inputQuery.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold border-none rounded-2xl px-5 py-3.5 text-xs md:text-sm cursor-pointer shadow-md transition-all flex items-center gap-1.5 flex-shrink-0"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  )
}
