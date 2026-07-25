import { afterEach, describe, expect, it, vi } from "vitest"
import {
  fetchSampleQuestions,
  chatWithGovernor,
  streamChatWithGovernor,
} from "./governorAgentApi.js"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// ── fetchSampleQuestions ──────────────────────────────────────────────────────

describe("fetchSampleQuestions", () => {
  it("POSTs to /api/agent/sample-questions and returns questions array", async () => {
    const payload = { questions: ["좌4동에 필요한 시설은?", "반송2동 우선순위는?"] }
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => payload })))

    const result = await fetchSampleQuestions({ locale: "ko", analysis: {} })

    expect(fetch).toHaveBeenCalledWith(
      "/api/agent/sample-questions",
      expect.objectContaining({ method: "POST" })
    )
    expect(result.questions).toHaveLength(2)
  })

  it("throws when the response is not ok", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, text: async () => "Bad Request" })))

    await expect(fetchSampleQuestions({})).rejects.toThrow("Bad Request")
  })
})

// ── chatWithGovernor ──────────────────────────────────────────────────────────

describe("chatWithGovernor", () => {
  it("POSTs to /api/agent/chat with message and returns reply", async () => {
    const payload = { reply: "좌4동은 격차 1위입니다.", sessionId: "abc123", model: "claude-sonnet-4-6" }
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => payload })))

    const result = await chatWithGovernor({ message: "좌4동 분석해줘", locale: "ko" })

    expect(fetch).toHaveBeenCalledWith(
      "/api/agent/chat",
      expect.objectContaining({ method: "POST" })
    )
    const body = JSON.parse(fetch.mock.calls[0][1].body)
    expect(body.message).toBe("좌4동 분석해줘")
    expect(body.locale).toBe("ko")
    expect(result.reply).toContain("좌4동")
  })

  it("throws with detail message when response is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        json: async () => ({ detail: "Agent unavailable" }),
      }))
    )

    await expect(chatWithGovernor({ message: "test" })).rejects.toThrow("Agent unavailable")
  })
})

// ── streamChatWithGovernor ────────────────────────────────────────────────────

/** Build a fake ReadableStream from an array of SSE frame strings. */
function makeStream(frames) {
  const encoder = new TextEncoder()
  const chunks = frames.map((f) => encoder.encode(f))
  let i = 0
  return {
    getReader() {
      return {
        async read() {
          if (i < chunks.length) return { done: false, value: chunks[i++] }
          return { done: true, value: undefined }
        },
      }
    },
  }
}

function sseFrame(obj) {
  return `data: ${JSON.stringify(obj)}\n\n`
}

describe("streamChatWithGovernor", () => {
  it("calls /api/agent/chat/stream with SSE Accept header", async () => {
    const stream = makeStream([
      sseFrame({ type: "meta", sessionId: "s1", model: "m" }),
      sseFrame({ type: "done", reply: "ok", sessionId: "s1", sampleQuestions: [] }),
    ])
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, body: stream }))
    )

    await streamChatWithGovernor({ message: "test" }, {})

    expect(fetch).toHaveBeenCalledWith(
      "/api/agent/chat/stream",
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: "text/event-stream" }),
      })
    )
  })

  it("fires onMeta, onDelta, onDone handlers from SSE frames", async () => {
    const stream = makeStream([
      sseFrame({ type: "meta", sessionId: "sess-1", model: "claude" }),
      sseFrame({ type: "delta", text: "좌4동" }),
      sseFrame({ type: "delta", text: "은 1위입니다." }),
      sseFrame({ type: "done", reply: "좌4동은 1위입니다.", sessionId: "sess-1", sampleQuestions: [] }),
    ])
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, body: stream })))

    const meta = vi.fn()
    const delta = vi.fn()
    const done = vi.fn()

    await streamChatWithGovernor({ message: "test" }, { onMeta: meta, onDelta: delta, onDone: done })

    expect(meta).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "sess-1" }))
    expect(delta).toHaveBeenCalledTimes(2)
    expect(delta).toHaveBeenNthCalledWith(1, "좌4동")
    expect(delta).toHaveBeenNthCalledWith(2, "은 1위입니다.")
    expect(done).toHaveBeenCalledWith(expect.objectContaining({ reply: "좌4동은 1위입니다." }))
  })

  it("throws when the server returns an error frame", async () => {
    const stream = makeStream([
      sseFrame({ type: "meta", sessionId: "s1", model: "m" }),
      sseFrame({ type: "error", detail: "Agent error: timeout" }),
    ])
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, body: stream })))

    await expect(
      streamChatWithGovernor({ message: "test" }, {})
    ).rejects.toThrow("Agent error: timeout")
  })

  it("throws when the HTTP response itself is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        json: async () => ({ detail: "503 gateway" }),
      }))
    )

    await expect(streamChatWithGovernor({ message: "test" }, {})).rejects.toThrow("503 gateway")
  })

  it("returns the finalResult from the done frame", async () => {
    const donePayload = { type: "done", reply: "결과", sessionId: "s2", sampleQuestions: ["q1"] }
    const stream = makeStream([
      sseFrame({ type: "meta", sessionId: "s2", model: "m" }),
      sseFrame(donePayload),
    ])
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, body: stream })))

    const result = await streamChatWithGovernor({ message: "test" }, {})

    expect(result.reply).toBe("결과")
    expect(result.sampleQuestions).toEqual(["q1"])
  })
})
