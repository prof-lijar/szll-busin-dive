import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  classifyTableHeaders,
  matchAnalysisPlace,
  parseMarkdownTableNode,
} from "../../lib/matchAnalysisPlace"

// Airbnb tokens
const AB = {
  primary:      "#ff385c",
  ink:          "#222222",
  body:         "#3f3f3f",
  muted:        "#6a6a6a",
  hairline:     "#dddddd",
  hairlineSoft: "#ebebeb",
  canvas:       "#ffffff",
  surfaceSoft:  "#f7f7f7",
}

function InteractivePlaceTable({ node, places, onPlaceSelect, selectedId, tableHint }) {
  const parsed = parseMarkdownTableNode(node)
  if (!parsed) return null

  const layout = classifyTableHeaders(parsed.headers)
  const clickable = layout.interactive && typeof onPlaceSelect === "function"

  return (
    <div style={{
      margin: "10px 0", overflowX: "auto",
      borderRadius: 8, border: `1px solid ${AB.hairlineSoft}`,
      background: AB.canvas,
      boxShadow: "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px",
    }}>
      <table style={{ width: "100%", minWidth: 256, borderCollapse: "collapse", textAlign: "left", fontSize: 12 }}>
        <thead>
          <tr style={{ background: AB.surfaceSoft }}>
            {parsed.headers.map((h) => (
              <th key={h} style={{
                padding: "7px 10px", fontWeight: 600,
                color: AB.ink, whiteSpace: "nowrap",
                borderBottom: `1px solid ${AB.hairlineSoft}`,
              }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parsed.rows.map((cells, rowIndex) => {
            const destination = layout.destinationIndex >= 0 ? cells[layout.destinationIndex] : ""
            const nearestName = layout.nearestIndex >= 0 ? cells[layout.nearestIndex] : ""
            const matched = clickable ? matchAnalysisPlace(places, { destination, nearestName }) : null
            const active = matched && matched.id === selectedId

            return (
              <tr
                key={`${destination}-${rowIndex}`}
                style={{
                  borderBottom: `1px solid ${AB.hairlineSoft}`,
                  background: active ? "#fff5f7" : AB.canvas,
                  cursor: clickable && matched ? "pointer" : undefined,
                  transition: "background 0.12s",
                }}
                onClick={clickable && matched ? () => onPlaceSelect(matched, { facilityType: matched.facilityType }) : undefined}
                onMouseEnter={(e) => { if (clickable && matched && !active) e.currentTarget.style.background = AB.surfaceSoft }}
                onMouseLeave={(e) => { if (clickable && matched && !active) e.currentTarget.style.background = AB.canvas }}
              >
                {cells.map((cell, i) => (
                  <td key={`${rowIndex}-${i}`} style={{
                    padding: "7px 10px", color: AB.body,
                    fontWeight: i === layout.destinationIndex && matched ? 600 : i === layout.tripsIndex ? 700 : 400,
                    color: i === layout.destinationIndex && matched ? AB.primary : AB.body,
                  }}>
                    {cell}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      {clickable && tableHint && (
        <p style={{
          margin: 0, padding: "5px 10px",
          borderTop: `1px solid ${AB.hairlineSoft}`,
          fontSize: 11, color: AB.muted,
          background: AB.surfaceSoft,
        }}>
          {tableHint}
        </p>
      )}
    </div>
  )
}

/** Renders agent replies as clean markdown using Airbnb design tokens. */
export default function AgentMarkdown({ children, places = [], onPlaceSelect, selectedId, tableHint }) {
  const hint = tableHint ?? "행을 클릭하면 지도에서 드롭오프와 최근접 시설을 표시합니다"

  return (
    <div style={{ fontSize: 13, lineHeight: 1.55, color: AB.body }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children: c }) => (
            <h3 style={{ margin: "12px 0 6px", fontSize: 14, fontWeight: 700, color: AB.ink, letterSpacing: -0.2 }}>{c}</h3>
          ),
          h2: ({ children: c }) => (
            <h4 style={{
              margin: "10px 0 5px", fontSize: 13, fontWeight: 700, color: AB.ink,
              borderBottom: `1px solid ${AB.hairlineSoft}`, paddingBottom: 4,
            }}>{c}</h4>
          ),
          h3: ({ children: c }) => (
            <h5 style={{
              margin: "8px 0 4px", fontSize: 11, fontWeight: 700,
              color: AB.muted, textTransform: "uppercase", letterSpacing: "0.4px",
            }}>{c}</h5>
          ),
          p: ({ children: c }) => (
            <p style={{ margin: "5px 0", fontSize: 13, lineHeight: 1.55 }}>{c}</p>
          ),
          strong: ({ children: c }) => (
            <strong style={{ fontWeight: 600, color: AB.ink }}>{c}</strong>
          ),
          em: ({ children: c }) => (
            <em style={{ fontStyle: "italic", color: AB.muted }}>{c}</em>
          ),
          ul: ({ children: c }) => (
            <ul style={{ margin: "5px 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 3 }}>{c}</ul>
          ),
          ol: ({ children: c }) => (
            <ol style={{ margin: "5px 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 3 }}>{c}</ol>
          ),
          li: ({ children: c }) => (
            <li style={{ paddingLeft: 2, lineHeight: 1.4 }}>{c}</li>
          ),
          hr: () => (
            <hr style={{ margin: "10px 0", border: 0, borderTop: `1px solid ${AB.hairlineSoft}` }} />
          ),
          blockquote: ({ children: c }) => (
            <blockquote style={{
              margin: "8px 0", padding: "8px 12px",
              borderLeft: `3px solid ${AB.primary}`,
              background: "#fff5f7",
              borderRadius: "0 8px 8px 0",
              fontSize: 12, lineHeight: 1.5, color: AB.body,
            }}>
              {c}
            </blockquote>
          ),
          a: ({ href, children: c }) => (
            <a href={href} target="_blank" rel="noreferrer"
              style={{ color: AB.primary, textDecoration: "underline", textUnderlineOffset: 2 }}>
              {c}
            </a>
          ),
          code: ({ className, children: c }) =>
            className ? (
              <code style={{
                display: "block", overflowX: "auto",
                background: AB.surfaceSoft, borderRadius: 8,
                padding: 10, fontFamily: "monospace", fontSize: 12,
              }}>
                {c}
              </code>
            ) : (
              <code style={{
                background: AB.surfaceSoft, borderRadius: 4,
                padding: "1px 5px", fontFamily: "monospace",
                fontSize: 12, color: AB.ink,
              }}>
                {c}
              </code>
            ),
          pre: ({ children: c }) => (
            <pre style={{
              margin: "8px 0", overflowX: "auto",
              background: AB.surfaceSoft,
              border: `1px solid ${AB.hairlineSoft}`,
              borderRadius: 8, padding: 10,
            }}>
              {c}
            </pre>
          ),
          table: ({ node, children: c }) => {
            if (parseMarkdownTableNode(node)) {
              return (
                <InteractivePlaceTable
                  node={node}
                  places={places}
                  onPlaceSelect={onPlaceSelect}
                  selectedId={selectedId}
                  tableHint={hint}
                />
              )
            }
            return (
              <div style={{ margin: "10px 0", overflowX: "auto", borderRadius: 8, border: `1px solid ${AB.hairlineSoft}` }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>{c}</table>
              </div>
            )
          },
          thead: ({ children: c }) => (
            <thead style={{ background: AB.surfaceSoft }}>{c}</thead>
          ),
          tbody: ({ children: c }) => <tbody>{c}</tbody>,
          tr: ({ children: c }) => (
            <tr style={{ borderBottom: `1px solid ${AB.hairlineSoft}` }}>{c}</tr>
          ),
          th: ({ children: c }) => (
            <th style={{ padding: "7px 10px", fontWeight: 600, color: AB.ink, textAlign: "left", whiteSpace: "nowrap" }}>{c}</th>
          ),
          td: ({ children: c }) => (
            <td style={{ padding: "7px 10px", color: AB.body }}>{c}</td>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
