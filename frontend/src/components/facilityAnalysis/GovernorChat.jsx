import { useEffect, useRef, useState, useCallback } from "react"
import { fetchSampleQuestions, streamChatWithGovernor } from "../../api/governorAgentApi"
import { resolveAutoMapFocus } from "../../lib/matchAnalysisPlace"
import { useLocale } from "../../i18n/LocaleContext"
import AgentMarkdown from "./AgentMarkdown"

// ── Copy button ───────────────────────────────────────────────────────────────
function CopyButton({ markdown }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [markdown])

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="마크다운으로 복사"
      style={{
        marginTop: 6, display: "flex", alignItems: "center", gap: 4,
        background: "none", border: `1px solid ${copied ? "#dddddd" : "#ebebeb"}`,
        borderRadius: 9999, padding: "3px 10px",
        fontSize: 11, fontWeight: 500, lineHeight: 1,
        color: copied ? "#6a6a6a" : "#929292",
        cursor: "pointer", transition: "all 0.15s",
        alignSelf: "flex-start",
      }}
      onMouseEnter={(e) => { if (!copied) { e.currentTarget.style.borderColor = "#dddddd"; e.currentTarget.style.color = "#3f3f3f" }}}
      onMouseLeave={(e) => { if (!copied) { e.currentTarget.style.borderColor = "#ebebeb"; e.currentTarget.style.color = "#929292" }}}
    >
      {copied ? (
        <>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="#6a6a6a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          복사됨
        </>
      ) : (
        <>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <rect x="4" y="4" width="7" height="7" rx="1.5" stroke="#929292" strokeWidth="1.2"/>
            <path d="M3 8H2a1 1 0 01-1-1V2a1 1 0 011-1h5a1 1 0 011 1v1" stroke="#929292" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          .md 복사
        </>
      )}
    </button>
  )
}

// ── Airbnb design-system tokens (inline — no CSS var dependency) ──────────────
const AB = {
  primary:      "#ff385c",
  primaryHover: "#e00b41",
  ink:          "#222222",
  body:         "#3f3f3f",
  muted:        "#6a6a6a",
  mutedSoft:    "#929292",
  hairline:     "#dddddd",
  hairlineSoft: "#ebebeb",
  canvas:       "#ffffff",
  surfaceSoft:  "#f7f7f7",
  surfaceStrong:"#f2f2f2",
  error:        "#c13515",
  // The single Airbnb shadow tier
  shadow: "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px, rgba(0,0,0,0.1) 0 4px 8px",
}

/**
 * @param {"floating"|"panel"} variant
 * panel = fills parent (Agent tab); floating = overlay card
 */
export default function GovernorChat({
  analysisContext,
  places = [],
  gapPlaces = [],
  placesByType = null,
  gapsByType = null,
  facilityType = "toilet",
  selectedId,
  onPlaceSelect,
  open = true,
  onClose,
  variant = "floating",
}) {
  const { locale, t } = useLocale()
  const p = t.facilityAnalysisPage
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [samples, setSamples] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState("")
  const bottomRef = useRef(null)
  const samplesLoadedRef = useRef(false)
  const abortRef = useRef(null)
  const autoFocusKeyRef = useRef(null)
  const isPanel = variant === "panel"
  const showSamples = samples.length > 0 && messages.length === 0

  function tryAutoFocusMap(question, reply) {
    if (typeof onPlaceSelect !== "function") return
    const focus = resolveAutoMapFocus({
      question,
      reply,
      places,
      gapPlaces: gapPlaces.length ? gapPlaces : analysisContext?.gaps ?? [],
      placesByType,
      gapsByType,
      facilityTypeHint: facilityType,
    })
    if (!focus) return
    const key = `${focus.facilityType || facilityType}:${focus.place?.id || "_type"}`
    if (autoFocusKeyRef.current === key) return
    autoFocusKeyRef.current = key
    if (focus.place) onPlaceSelect(focus.place, { facilityType: focus.facilityType })
    else if (focus.facilityType) onPlaceSelect(null, { facilityType: focus.facilityType })
  }

  useEffect(() => {
    if (!open || !analysisContext || samplesLoadedRef.current) return
    let cancelled = false
    fetchSampleQuestions({ locale, analysis: analysisContext })
      .then((res) => {
        if (cancelled) return
        samplesLoadedRef.current = true
        setSamples(res.questions ?? [])
      })
      .catch(() => { if (!cancelled) setSamples([]) })
    return () => { cancelled = true }
  }, [open, locale, analysisContext])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, busy, streaming])

  useEffect(() => () => { abortRef.current?.abort() }, [])

  async function send(text) {
    const trimmed = text.trim()
    if (!trimmed || busy) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const historyForApi = messages
    autoFocusKeyRef.current = null
    tryAutoFocusMap(trimmed, "")

    let streamed = ""
    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmed },
      { role: "assistant", content: "", streaming: true },
    ])
    setInput("")
    setBusy(true)
    setStreaming(true)
    setError("")

    try {
      await streamChatWithGovernor(
        { message: trimmed, sessionId, locale, analysis: analysisContext, history: historyForApi },
        {
          signal: controller.signal,
          onMeta: (meta) => { if (meta.sessionId) setSessionId(meta.sessionId) },
          onDelta: (chunk) => {
            streamed += chunk
            tryAutoFocusMap(trimmed, streamed)
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (!last || last.role !== "assistant") return prev
              next[next.length - 1] = { ...last, content: streamed, streaming: true }
              return next
            })
          },
          onDone: (done) => {
            if (done.sessionId) setSessionId(done.sessionId)
            const finalReply = done.reply ?? streamed
            tryAutoFocusMap(trimmed, finalReply)
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (!last || last.role !== "assistant") return prev
              next[next.length - 1] = { role: "assistant", content: finalReply, streaming: false }
              return next
            })
          },
        },
      )
    } catch (err) {
      if (err?.name === "AbortError") return
      setError(err?.message || "chat failed")
      setMessages((prev) => {
        const next = [...prev]
        const last = next[next.length - 1]
        if (last?.role === "assistant" && !last.content) next.pop()
        else if (last?.role === "assistant") next[next.length - 1] = { ...last, streaming: false }
        return next
      })
    } finally {
      setBusy(false)
      setStreaming(false)
      if (abortRef.current === controller) abortRef.current = null
    }
  }

  if (!open) return null

  return (
    <div
      style={
        isPanel
          ? { display: "flex", flexDirection: "column", minHeight: 0, flex: 1, overflow: "hidden" }
          : {
              position: "absolute", bottom: 12, left: 12, zIndex: 670,
              display: "flex", flexDirection: "column", overflow: "hidden",
              width: "min(calc(100% - 1.5rem), 24rem)",
              background: AB.canvas, borderRadius: 20,
              border: `1px solid ${AB.hairlineSoft}`,
              boxShadow: AB.shadow,
            }
      }
    >
      {/* ── floating header ── */}
      {!isPanel && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 8, padding: "10px 16px",
          borderBottom: `1px solid ${AB.hairlineSoft}`,
        }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: AB.ink, lineHeight: 1.25 }}>
              {p?.agentTitle ?? "계획 상담 에이전트"}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: AB.muted, lineHeight: 1.33, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {p?.agentLead ?? "사전 분석 기반"}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={p?.agentClose ?? "닫기"}
              style={{
                width: 32, height: 32, borderRadius: 9999, border: "none",
                background: AB.surfaceStrong, color: AB.muted,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, lineHeight: 1,
              }}
            >
              ×
            </button>
          )}
        </div>
      )}

      {/* ── message list ── */}
      <div style={{
        flex: 1, minHeight: 0, overflowY: "auto",
        display: "flex", flexDirection: "column", gap: 8,
        padding: "12px 12px 4px",
        ...(isPanel ? {} : { maxHeight: 260, minHeight: 160 }),
      }}>
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            style={
              m.role === "user"
                ? {
                    alignSelf: "flex-end", maxWidth: "88%",
                    background: AB.primary, color: AB.canvas,
                    borderRadius: 20, padding: "9px 14px",
                    fontSize: 13, lineHeight: 1.45, fontWeight: 400,
                    whiteSpace: "pre-wrap", wordBreak: "break-word",
                  }
                : {
                    alignSelf: "flex-start", width: "100%",
                    background: AB.surfaceSoft,
                    borderRadius: 14, padding: "10px 12px",
                    color: AB.body,
                  }
            }
          >
            {m.role === "assistant" ? (
              m.content ? (
                <>
                  <AgentMarkdown
                    places={places}
                    selectedId={selectedId}
                    onPlaceSelect={onPlaceSelect}
                    tableHint={p?.agentTableHint}
                  >
                    {m.content}
                  </AgentMarkdown>
                  {m.streaming ? (
                    <span style={{
                      display: "inline-block", width: 6, height: 13,
                      marginLeft: 2, verticalAlign: "middle",
                      background: AB.primary, borderRadius: 3,
                      animation: "pulse 1s ease-in-out infinite",
                    }} aria-hidden />
                  ) : (
                    <CopyButton markdown={m.content} />
                  )}
                </>
              ) : (
                <p style={{ margin: 0, fontSize: 12, color: AB.mutedSoft }}>
                  {p?.agentThinking ?? "답변 생성 중…"}
                </p>
              )
            ) : m.content}
          </div>
        ))}

        {busy && !streaming && (
          <div style={{
            alignSelf: "flex-start", background: AB.surfaceSoft,
            borderRadius: 14, padding: "10px 12px",
          }}>
            <p style={{ margin: 0, fontSize: 12, color: AB.mutedSoft }}>
              {p?.agentThinking ?? "답변 생성 중…"}
            </p>
          </div>
        )}

        {error && (
          <p style={{ margin: "4px 4px 0", fontSize: 12, color: AB.error }}>{error}</p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── sample question chips ── */}
      {showSamples && (
        <div style={{
          flexShrink: 0, display: "flex", flexDirection: "column", gap: 6,
          padding: "10px 12px 8px",
        }}>
          {samples.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => send(q)}
              style={{
                width: "100%", textAlign: "left",
                background: AB.canvas, border: `1px solid ${AB.hairline}`,
                borderRadius: 8, padding: "9px 12px",
                fontSize: 13, fontWeight: 500, lineHeight: 1.4,
                color: AB.ink, cursor: "pointer",
                transition: "border-color 0.15s",
                opacity: busy ? 0.5 : 1,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = AB.primary }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = AB.hairline }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── input bar ── */}
      <form
        onSubmit={(e) => { e.preventDefault(); send(input) }}
        style={{
          flexShrink: 0, display: "flex", gap: 8, alignItems: "center",
          padding: "10px 12px",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={p?.agentPlaceholder ?? "우선 설치 장소에 대해 물어보세요…"}
          disabled={busy}
          style={{
            flex: 1, minWidth: 0, height: 40,
            background: AB.canvas, border: `1px solid ${AB.hairline}`,
            borderRadius: 9999, padding: "0 16px",
            fontSize: 14, color: AB.ink, outline: "none",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = AB.ink; e.currentTarget.style.borderWidth = "2px" }}
          onBlur={(e) => { e.currentTarget.style.borderColor = AB.hairline; e.currentTarget.style.borderWidth = "1px" }}
        />
        {/* Rausch search-orb send button */}
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label={p?.agentSend ?? "전송"}
          style={{
            width: 40, height: 40, flexShrink: 0, borderRadius: 9999,
            background: busy || !input.trim() ? "#ffd1da" : AB.primary,
            border: "none", color: AB.canvas, cursor: busy || !input.trim() ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => { if (!busy && input.trim()) e.currentTarget.style.background = AB.primaryHover }}
          onMouseLeave={(e) => { if (!busy && input.trim()) e.currentTarget.style.background = AB.primary }}
        >
          {/* Arrow-up icon */}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </form>
    </div>
  )
}
