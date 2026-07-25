import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  classifyTableHeaders,
  matchAnalysisPlace,
  parseMarkdownTableNode,
} from "../../lib/matchAnalysisPlace"

function InteractivePlaceTable({
  node,
  places,
  onPlaceSelect,
  selectedId,
  tableHint,
}) {
  const parsed = parseMarkdownTableNode(node)
  if (!parsed) return null

  const layout = classifyTableHeaders(parsed.headers)
  const clickable = layout.interactive && typeof onPlaceSelect === "function"

  return (
    <div className="my-2.5 overflow-x-auto rounded-lg border border-[var(--color-line)] bg-white shadow-sm">
      <table className="w-full min-w-[16rem] border-collapse text-left text-[11px]">
        <thead className="bg-[var(--color-sea)]/10 text-[var(--color-sea-deep)]">
          <tr>
            {parsed.headers.map((h) => (
              <th key={h} className="whitespace-nowrap px-2.5 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-line)]">
          {parsed.rows.map((cells, rowIndex) => {
            const destination =
              layout.destinationIndex >= 0 ? cells[layout.destinationIndex] : ""
            const nearestName =
              layout.nearestIndex >= 0 ? cells[layout.nearestIndex] : ""
            const matched = clickable
              ? matchAnalysisPlace(places, { destination, nearestName })
              : null
            const active = matched && matched.id === selectedId

            return (
              <tr
                key={`${destination}-${rowIndex}`}
                className={`align-top ${
                  clickable && matched
                    ? "cursor-pointer transition-colors hover:bg-[var(--color-sea-mist)]"
                    : ""
                } ${active ? "bg-[var(--color-sea-mist)]" : ""}`}
                    onClick={
                  clickable && matched
                    ? () =>
                        onPlaceSelect(matched, {
                          facilityType: matched.facilityType,
                        })
                    : undefined
                }
                title={
                  clickable && matched
                    ? "Show on map"
                    : clickable
                      ? "No matching place in analysis"
                      : undefined
                }
              >
                {cells.map((cell, i) => (
                  <td
                    key={`${rowIndex}-${i}`}
                    className={`px-2.5 py-2 text-[var(--color-ink)] ${
                      i === layout.destinationIndex && matched ? "font-semibold text-[var(--color-sea-deep)]" : ""
                    } ${i === layout.tripsIndex ? "font-bold" : ""}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      {clickable ? (
        <p className="border-t border-[var(--color-line)] bg-[var(--color-sand)]/50 px-2.5 py-1 text-[10px] text-[var(--color-ink-soft)]">
          {tableHint}
        </p>
      ) : null}
    </div>
  )
}

/** Renders agent replies as clean markdown (GFM tables, lists, quotes). */
export default function AgentMarkdown({
  children,
  places = [],
  onPlaceSelect,
  selectedId,
  tableHint,
}) {
  const hint =
    tableHint ?? "Click a row to show drop-off + nearest facility on the map"
  return (
    <div className="agent-md text-[12px] leading-relaxed text-[var(--color-ink)]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children: c }) => (
            <h3 className="mt-3 mb-1.5 font-display text-[14px] font-bold tracking-tight text-[var(--color-ink)] first:mt-0">
              {c}
            </h3>
          ),
          h2: ({ children: c }) => (
            <h4 className="mt-3 mb-1.5 border-b border-[var(--color-line)] pb-1 text-[12px] font-bold text-[var(--color-ink)] first:mt-0">
              {c}
            </h4>
          ),
          h3: ({ children: c }) => (
            <h5 className="mt-2.5 mb-1 text-[11px] font-bold tracking-wide text-[var(--color-ink-soft)] uppercase first:mt-0">
              {c}
            </h5>
          ),
          p: ({ children: c }) => <p className="my-1.5 text-[12px] leading-relaxed">{c}</p>,
          strong: ({ children: c }) => (
            <strong className="font-semibold text-[var(--color-ink)]">{c}</strong>
          ),
          em: ({ children: c }) => <em className="italic text-[var(--color-ink-soft)]">{c}</em>,
          ul: ({ children: c }) => (
            <ul className="my-1.5 list-disc space-y-1 pl-4 marker:text-[var(--color-sea)]">{c}</ul>
          ),
          ol: ({ children: c }) => (
            <ol className="my-1.5 list-decimal space-y-1 pl-4 marker:text-[var(--color-sea)]">{c}</ol>
          ),
          li: ({ children: c }) => <li className="pl-0.5 leading-snug">{c}</li>,
          hr: () => <hr className="my-3 border-0 border-t border-[var(--color-line)]" />,
          blockquote: ({ children: c }) => (
            <blockquote className="my-2 rounded-r-lg border-l-2 border-[var(--color-sea)] bg-white/70 px-3 py-2 text-[11px] leading-relaxed text-[var(--color-ink-soft)]">
              {c}
            </blockquote>
          ),
          a: ({ href, children: c }) => (
            <a
              href={href}
              className="font-medium text-[var(--color-sea)] underline-offset-2 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {c}
            </a>
          ),
          code: ({ className, children: c }) =>
            className ? (
              <code className="block overflow-x-auto rounded-lg bg-white/80 p-2 font-mono text-[11px]">
                {c}
              </code>
            ) : (
              <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px] text-[var(--color-sea-deep)]">
                {c}
              </code>
            ),
          pre: ({ children: c }) => (
            <pre className="my-2 overflow-x-auto rounded-lg border border-[var(--color-line)] bg-white/80 p-2">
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
              <div className="my-2.5 overflow-x-auto rounded-lg border border-[var(--color-line)] bg-white shadow-sm">
                <table className="w-full min-w-[16rem] border-collapse text-left text-[11px]">{c}</table>
              </div>
            )
          },
          thead: ({ children: c }) => (
            <thead className="bg-[var(--color-sea)]/10 text-[var(--color-sea-deep)]">{c}</thead>
          ),
          tbody: ({ children: c }) => <tbody className="divide-y divide-[var(--color-line)]">{c}</tbody>,
          tr: ({ children: c }) => <tr className="align-top">{c}</tr>,
          th: ({ children: c }) => (
            <th className="whitespace-nowrap px-2.5 py-2 font-semibold">{c}</th>
          ),
          td: ({ children: c }) => (
            <td className="px-2.5 py-2 text-[var(--color-ink)] [&_strong]:text-[var(--color-sea-deep)]">
              {c}
            </td>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
