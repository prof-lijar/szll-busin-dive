/**
 * Fuzzy-match agent table destination / facility labels to analysis places.
 */

export function normalizePlaceQuery(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[~～≈약]?\s*\d+\s*m\b/gi, "")
    .replace(/[,./·・\-–—_|]/g, " ")
    .replace(/\s+/g, "")
    .trim()
}

function tokenSet(normalized) {
  // Split long Korean strings into overlapping chunks for partial overlap
  const s = normalized
  if (!s) return new Set()
  if (s.length <= 4) return new Set([s])
  const out = new Set([s])
  for (let i = 0; i < s.length - 1; i += 1) {
    out.add(s.slice(i, i + 2))
  }
  return out
}

/** Similarity 0..1 between two place-like strings. */
export function scorePlaceSimilarity(a, b) {
  const qa = normalizePlaceQuery(a)
  const qb = normalizePlaceQuery(b)
  if (!qa || !qb) return 0
  if (qa === qb) return 1
  if (qa.includes(qb) || qb.includes(qa)) {
    const shorter = Math.min(qa.length, qb.length)
    const longer = Math.max(qa.length, qb.length)
    return 0.72 + 0.28 * (shorter / longer)
  }

  const ta = tokenSet(qa)
  const tb = tokenSet(qb)
  let inter = 0
  for (const t of ta) {
    if (tb.has(t)) inter += 1
  }
  const union = ta.size + tb.size - inter
  if (union <= 0) return 0
  return (inter / union) * 0.9
}

/**
 * @param {Array<{ id: string, placeName: string, nearestName?: string|null }>} places
 * @param {{ destination?: string, nearestName?: string }} query
 * @param {{ minScore?: number }} [options]
 */
export function matchAnalysisPlace(places, query, options = {}) {
  const minScore = options.minScore ?? 0.45
  const destination = query?.destination ?? ""
  const nearest = query?.nearestName ?? ""
  if (!places?.length || (!destination && !nearest)) return null

  let best = null
  let bestScore = 0

  for (const place of places) {
    const destScore = scorePlaceSimilarity(destination, place.placeName)
    const nearScore =
      nearest && place.nearestName
        ? scorePlaceSimilarity(nearest, place.nearestName)
        : 0

    let score = destScore
    if (nearScore >= 0.55) score = Math.min(1, destScore * 0.75 + nearScore * 0.35 + 0.08)
    else if (destScore < 0.4 && nearScore > destScore) score = nearScore * 0.85

    if (score > bestScore) {
      bestScore = score
      best = place
    }
  }

  return bestScore >= minScore ? best : null
}

const DEST_HEADER_RE =
  /destination|place|location|목적지|장소|도착|드롭|drop.?off|수요지/i
const NEAREST_HEADER_RE =
  /nearest|facility|facility name|최근접|시설|화장실|주차|restroom|parking|toilet/i
const DISTANCE_HEADER_RE = /distance|거리|meters?|\bm\b|거리\(m\)/i
const TRIPS_HEADER_RE = /trips?|demand|수요|건수|건/i

export function classifyTableHeaders(headers) {
  const cols = (headers ?? []).map((h) => String(h ?? "").trim())
  let destinationIndex = -1
  let nearestIndex = -1
  let distanceIndex = -1
  let tripsIndex = -1

  cols.forEach((h, i) => {
    if (destinationIndex < 0 && DEST_HEADER_RE.test(h)) destinationIndex = i
    else if (nearestIndex < 0 && NEAREST_HEADER_RE.test(h)) nearestIndex = i
    else if (distanceIndex < 0 && DISTANCE_HEADER_RE.test(h)) distanceIndex = i
    else if (tripsIndex < 0 && TRIPS_HEADER_RE.test(h)) tripsIndex = i
  })

  // Fallback: first column often destination when table looks place-like
  if (destinationIndex < 0 && cols.length >= 2 && (nearestIndex >= 0 || distanceIndex >= 0)) {
    destinationIndex = 0
  }

  return {
    destinationIndex,
    nearestIndex,
    distanceIndex,
    tripsIndex,
    interactive: destinationIndex >= 0,
  }
}

function hastText(node) {
  if (!node) return ""
  if (node.type === "text") return node.value ?? ""
  if (Array.isArray(node.children)) return node.children.map(hastText).join("")
  return ""
}

function cellNodes(rowNode) {
  return (rowNode?.children ?? []).filter(
    (c) => c.tagName === "th" || c.tagName === "td",
  )
}

/** Parse a GFM table hast node into headers + row cell strings. */
export function parseMarkdownTableNode(node) {
  if (!node?.children?.length) return null
  let headers = []
  const rows = []

  for (const child of node.children) {
    if (child.tagName === "thead") {
      const tr = (child.children ?? []).find((c) => c.tagName === "tr")
      if (tr) headers = cellNodes(tr).map((c) => hastText(c).trim())
    } else if (child.tagName === "tbody") {
      for (const tr of child.children ?? []) {
        if (tr.tagName !== "tr") continue
        rows.push(cellNodes(tr).map((c) => hastText(c).trim()))
      }
    } else if (child.tagName === "tr") {
      const cells = cellNodes(child).map((c) => hastText(c).trim())
      if (!headers.length && cells.length) headers = cells
      else rows.push(cells)
    }
  }

  if (!headers.length && !rows.length) return null
  return { headers, rows }
}

const TOP1_QUESTION_RE =
  /top\s*#?\s*1|top\s*one|why.*(priorit|gap|here|this)|#\s*1\b|1순위|가장\s*(우선|높은|먼)|우선\s*(순위|설치|이유)|왜\s*(여기|이곳|우선)|first\s*(gap|place)|highest\s*(priority|gap)/i

const FACILITY_OVERVIEW_RE =
  /what\s+about|how\s+about|where\s+(should|to|are|is)|which\s+(places?|sites?)|gaps?|어디에|어떤가|어떻|주차|화장실|엘리베이터|parking|toilet|restroom|elevator/i

const FACILITY_TYPE_PATTERNS = [
  { id: "parking", re: /\bparking\b|주차장?|주차\s*시설|주차\s*공백/i },
  { id: "elevator", re: /\belevator\b|\blift\b|엘리베이터|승강기/i },
  { id: "toilet", re: /\btoilet\b|\brestroom\b|\bwc\b|화장실|변기|위생/i },
  { id: "store", re: /\bstore\b|\bshop\b|매장|상점/i },
  { id: "restaurant", re: /\brestaurant\b|식당|음식점/i },
]

/**
 * Detect which facility type the user/agent turn is about.
 * Prefers the last matching type in the text (follow-ups like "what about parking").
 */
export function detectFacilityTypeIntent(text, fallback = null) {
  const raw = String(text ?? "")
  if (!raw.trim()) return fallback

  let lastHit = null
  let lastIndex = -1
  for (const { id, re } of FACILITY_TYPE_PATTERNS) {
    const match = raw.match(re)
    if (match?.index != null && match.index >= lastIndex) {
      lastIndex = match.index
      lastHit = id
    }
  }
  return lastHit ?? fallback
}

/**
 * Places whose names appear as contiguous substrings in text (normalized).
 */
export function findMentionedPlaces(text, places, options = {}) {
  const minLen = options.minNameLength ?? 4
  const nText = normalizePlaceQuery(text)
  if (!nText || !places?.length) return []

  const hits = []
  for (const place of places) {
    const nName = normalizePlaceQuery(place.placeName)
    if (!nName || nName.length < minLen) continue
    if (nText.includes(nName)) {
      hits.push({ place, score: 1, via: "name" })
      continue
    }
    // Distinctive mid-length stem (helps with "송정구덕포길 100" vs full "송정동 …")
    if (nName.length >= 8) {
      const stem = nName.slice(0, Math.min(12, nName.length))
      if (stem.length >= 6 && nText.includes(stem)) {
        hits.push({ place, score: 0.85, via: "stem" })
      }
    }
  }

  // Deduplicate by id, keep best score
  const byId = new Map()
  for (const hit of hits) {
    const prev = byId.get(hit.place.id)
    if (!prev || hit.score > prev.score) byId.set(hit.place.id, hit)
  }
  return [...byId.values()].sort((a, b) => b.score - a.score)
}

/** Parse markdown pipe tables from raw agent text. */
export function parseMarkdownTablesFromText(text) {
  const raw = String(text ?? "")
  const tables = []
  const lines = raw.split(/\r?\n/)
  let i = 0

  const splitRow = (line) => {
    const parts = line.split("|").map((c) => c.trim())
    return parts.filter((c, idx) => {
      if (idx === 0 && c === "") return false
      if (idx === parts.length - 1 && c === "") return false
      return true
    })
  }

  while (i < lines.length) {
    const headerLine = lines[i]
    const sepLine = lines[i + 1]
    if (
      headerLine?.includes("|") &&
      sepLine &&
      /^\s*\|?[\s:|-]+\|[\s:|-]+/.test(sepLine)
    ) {
      const headers = splitRow(headerLine)
      const rows = []
      let j = i + 2
      while (j < lines.length && lines[j].includes("|") && !/^\s*$/.test(lines[j])) {
        if (/^\s*\|?[\s:|-]+\|\s*$/.test(lines[j])) {
          j += 1
          continue
        }
        const cleaned = splitRow(lines[j])
        if (cleaned.length) rows.push(cleaned)
        j += 1
      }
      tables.push({ headers, rows })
      i = j
      continue
    }
    i += 1
  }
  return tables
}

/**
 * If agent text has destination table(s) with exactly one data row total → that place.
 * Multiple destination rows → null (user should click).
 */
export function singleDestinationFromReplyTables(reply, places) {
  const tables = parseMarkdownTablesFromText(reply)
  const destRows = []

  for (const table of tables) {
    const layout = classifyTableHeaders(table.headers)
    if (!layout.interactive || layout.destinationIndex < 0) continue
    for (const cells of table.rows) {
      const destination = cells[layout.destinationIndex] ?? ""
      const nearestName =
        layout.nearestIndex >= 0 ? cells[layout.nearestIndex] ?? "" : ""
      if (!destination) continue
      const matched = matchAnalysisPlace(places, { destination, nearestName })
      if (matched) destRows.push(matched)
    }
  }

  const unique = [...new Map(destRows.map((p) => [p.id, p])).values()]
  return unique.length === 1 ? unique[0] : null
}

/**
 * Auto map focus when the turn is about a single destination.
 * Returns `{ place, facilityType }` or null.
 */
export function resolveAutoMapFocus({
  question = "",
  reply = "",
  places = [],
  gapPlaces = [],
  facilityTypeHint = null,
  placesByType = null,
  gapsByType = null,
} = {}) {
  const detectedType =
    detectFacilityTypeIntent(`${question}\n${reply}`) ||
    detectFacilityTypeIntent(question) ||
    facilityTypeHint

  const placesForType =
    (detectedType && placesByType?.[detectedType]?.length
      ? placesByType[detectedType]
      : null) || places

  const gapsForType =
    (detectedType && gapsByType?.[detectedType]?.length
      ? gapsByType[detectedType]
      : null) || gapPlaces

  if (!placesForType?.length && !gapsForType?.length) {
    return detectedType ? { place: null, facilityType: detectedType } : null
  }

  const withType = (place) => {
    if (!place) return null
    return {
      place,
      facilityType: detectedType || place.facilityType || facilityTypeHint || null,
    }
  }

  const fromTable = singleDestinationFromReplyTables(reply, placesForType)
  if (fromTable) return withType(fromTable)

  const replyMentions = findMentionedPlaces(reply, placesForType)
  if (replyMentions.length === 1) return withType(replyMentions[0].place)
  if (replyMentions.length > 1) {
    // Still switch map facility type even if we don't pick a place
    return detectedType ? { place: null, facilityType: detectedType } : null
  }

  const questionMentions = findMentionedPlaces(question, placesForType)
  if (questionMentions.length === 1) return withType(questionMentions[0].place)

  // "what about parking" / type overview → top gap for that type
  if (
    detectedType &&
    gapsForType?.[0] &&
    FACILITY_OVERVIEW_RE.test(question) &&
    !replyMentions.length
  ) {
    const top = gapsForType[0]
    const full =
      placesForType.find((p) => p.id && p.id === top.id) ||
      placesForType.find((p) => p.placeName === top.placeName) ||
      matchAnalysisPlace(placesForType, {
        destination: top.placeName,
        nearestName: top.nearestName,
      }) ||
      top
    return withType(full)
  }

  // Specific "why top / priority" question → #1 gap while reply still streaming
  if (TOP1_QUESTION_RE.test(question) && gapsForType?.[0]) {
    const top = gapsForType[0]
    const full =
      placesForType.find((p) => p.id && p.id === top.id) ||
      placesForType.find((p) => p.placeName === top.placeName) ||
      matchAnalysisPlace(placesForType, {
        destination: top.placeName,
        nearestName: top.nearestName,
      })
    if (full && !replyMentions.length) return withType(full)
  }

  if (detectedType && detectedType !== facilityTypeHint) {
    return { place: null, facilityType: detectedType }
  }

  return null
}
