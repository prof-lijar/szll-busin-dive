export default function BarChart({ data, maxValue, unit = "" }) {
  const peak = maxValue ?? Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="flex h-36 items-end gap-2">
      {data.map((item) => {
        const height = Math.max(8, Math.round((item.value / peak) * 100))
        return (
          <div key={item.label ?? item.hour} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-28 w-full items-end justify-center">
              <div
                className="w-full max-w-8 rounded-t-md bg-[var(--color-sea)]/85 transition-all"
                style={{ height: `${height}%` }}
                title={`${item.value}${unit}`}
              />
            </div>
            <span className="text-[10px] font-medium text-[var(--color-ink-soft)]">
              {item.label ?? item.hour}
            </span>
          </div>
        )
      })}
    </div>
  )
}
