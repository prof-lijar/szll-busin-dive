import { useEffect, useRef, useState } from "react"
import { fetchSampleQuestions, streamChatWithGovernor } from "../../api/governorAgentApi"
import { resolveAutoMapFocus } from "../../lib/matchAnalysisPlace"
import { useLocale } from "../../i18n/LocaleContext"
import AgentMarkdown from "./AgentMarkdown"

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

    if (focus.place) {
      onPlaceSelect(focus.place, { facilityType: focus.facilityType })
    } else if (focus.facilityType) {
      onPlaceSelect(null, { facilityType: focus.facilityType })
    }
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
      .catch(() => {
        if (!cancelled) setSamples([])
      })
    return () => {
      cancelled = true
    }
  }, [open, locale, analysisContext])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, busy, streaming])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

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
        {
          message: trimmed,
          sessionId,
          locale,
          analysis: analysisContext,
          history: historyForApi,
        },
        {
          signal: controller.signal,
          onMeta: (meta) => {
            if (meta.sessionId) setSessionId(meta.sessionId)
          },
          onDelta: (chunk) => {
            streamed += chunk
            tryAutoFocusMap(trimmed, streamed)
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (!last || last.role !== "assistant") return prev
              next[next.length - 1] = {
                ...last,
                content: streamed,
                streaming: true,
              }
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
              next[next.length - 1] = {
                role: "assistant",
                content: finalReply,
                streaming: false,
              }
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
        if (last?.role === "assistant" && !last.content) {
          next.pop()
        } else if (last?.role === "assistant") {
          next[next.length - 1] = { ...last, streaming: false }
        }
        return next
      })
    } finally {
      setBusy(false)
      setStreaming(false)
      if (abortRef.current === controller) abortRef.current = null
    }
  }

  if (!open) return null

  const shell = isPanel
    ? "flex min-h-0 flex-1 flex-col overflow-hidden"
    : "absolute bottom-3 left-3 z-[670] flex w-[min(100%-1.5rem,24rem)] flex-col overflow-hidden rounded-2xl border border-[var(--color-line)] bg-white/95 shadow-xl backdrop-blur-md sm:left-16"

  return (
    <div className={shell}>
      {!isPanel ? (
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-line)] px-3 py-2.5">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--color-ink)]">
              {p?.agentTitle ?? "Ask the planning agent"}
            </p>
            <p className="truncate text-[10px] text-[var(--color-ink-soft)]">
              {p?.agentLead ?? "Grounded on Build here first"}
            </p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-8 items-center justify-center rounded-lg text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)]"
              aria-label={p?.agentClose ?? "Close"}
            >
              ×
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        className={`flex min-h-0 flex-col gap-2 overflow-y-auto px-3 py-2.5 ${
          isPanel ? "flex-1" : "max-h-64 min-h-40"
        }`}
      >
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            className={`max-w-[98%] rounded-xl px-2.5 py-2 ${
              m.role === "user"
                ? "ml-auto whitespace-pre-wrap bg-[var(--color-sea)] text-xs leading-relaxed text-white"
                : "w-full bg-[var(--color-sand)] text-[var(--color-ink)]"
            }`}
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
                    <span
                      className="mt-1 inline-block h-3 w-1.5 animate-pulse rounded-sm bg-[var(--color-sea)] align-middle"
                      aria-hidden
                    />
                  ) : null}
                </>
              ) : (
                <p className="text-[11px] text-[var(--color-ink-soft)]">
                  {p?.agentThinking ?? "Thinking…"}
                </p>
              )
            ) : (
              m.content
            )}
          </div>
        ))}
        {busy && !streaming ? (
          <p className="text-[11px] text-[var(--color-ink-soft)]">{p?.agentThinking ?? "Thinking…"}</p>
        ) : null}
        {error ? <p className="text-[11px] text-[var(--color-fail)]">{error}</p> : null}
        <div ref={bottomRef} />
      </div>

      {showSamples ? (
        <div className="flex shrink-0 flex-col gap-1.5 border-t border-[var(--color-line)] px-2.5 py-2">
          {samples.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => send(q)}
              className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-sand)] px-2.5 py-2 text-left text-[11px] leading-snug font-medium text-[var(--color-ink)] hover:border-[var(--color-sea)] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="flex shrink-0 gap-2 border-t border-[var(--color-line)] p-2.5"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={p?.agentPlaceholder ?? "Ask about priority places…"}
          className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--color-line)] bg-white px-3 text-xs outline-none focus:border-[var(--color-sea)]"
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-xl bg-[var(--color-sea)] px-3 text-xs font-semibold text-white disabled:opacity-50"
        >
          {p?.agentSend ?? "Send"}
        </button>
      </form>
    </div>
  )
}
