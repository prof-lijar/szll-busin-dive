/**
 * Governor ADK agent — chat + sample questions.
 * Proxied via Vite /api → backend :5000
 */

export async function fetchSampleQuestions(payload) {
  const res = await fetch("/api/agent/sample-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(detail || "sample-questions failed")
  }
  return res.json()
}

export async function chatWithGovernor(payload) {
  const res = await fetch("/api/agent/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    let detail = "agent chat failed"
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      /* ignore */
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail))
  }
  return res.json()
}

/**
 * Stream chat via SSE (`POST /api/agent/chat/stream`).
 * Events: { type: "meta"|"delta"|"done"|"error", ... }
 */
export async function streamChatWithGovernor(payload, handlers = {}) {
  const { onMeta, onDelta, onDone, signal } = handlers

  const res = await fetch("/api/agent/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(payload),
    signal,
  })

  if (!res.ok) {
    let detail = "agent stream failed"
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      detail = (await res.text()) || detail
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail))
  }

  if (!res.body) {
    throw new Error("Streaming not supported in this browser")
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let finalResult = null

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const frames = buffer.split("\n\n")
    buffer = frames.pop() ?? ""

    for (const frame of frames) {
      const dataLine = frame
        .split("\n")
        .map((l) => l.trimEnd())
        .find((l) => l.startsWith("data:"))
      if (!dataLine) continue

      const raw = dataLine.replace(/^data:\s?/, "")
      if (!raw || raw === "[DONE]") continue

      let event
      try {
        event = JSON.parse(raw)
      } catch {
        continue
      }

      if (event.type === "meta") {
        onMeta?.(event)
      } else if (event.type === "delta" && event.text) {
        onDelta?.(event.text)
      } else if (event.type === "done") {
        finalResult = event
        onDone?.(event)
      } else if (event.type === "error") {
        throw new Error(event.detail || "agent stream error")
      }
    }
  }

  return finalResult
}
