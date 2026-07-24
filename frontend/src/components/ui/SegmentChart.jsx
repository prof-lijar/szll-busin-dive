export default function SegmentChart({ segments, total }) {
  const sum = total ?? segments.reduce((acc, s) => acc + s.count, 0)

  return (
    <div className="space-y-3">
      <div className="flex h-3 overflow-hidden rounded-full bg-[var(--color-sand)]">
        {segments.map((seg) => (
          <div
            key={seg.status}
            style={{
              width: `${(seg.count / sum) * 100}%`,
              backgroundColor: seg.color,
            }}
            title={`${seg.status}: ${seg.count}`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-3 gap-2">
        {segments.map((seg) => (
          <li key={seg.status} className="rounded-xl bg-[var(--color-sand)]/70 px-3 py-2">
            <p className="text-[10px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
              {seg.status}
            </p>
            <p className="font-num font-display text-xl font-bold" style={{ color: seg.color }}>
              {seg.count}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
