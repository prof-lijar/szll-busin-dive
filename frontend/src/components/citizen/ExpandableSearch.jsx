import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

/**
 * 원형 → 가로로 늘어나는 검색바
 * 입력 시 후보 목록, 선택/Enter 시 onPick(place)
 */
export default function ExpandableSearch({
  value,
  onChange,
  placeholder = "장소·주소 검색",
  className = "",
  suggestions = [],
  onPick,
}) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const inputRef = useRef(null)
  const rootRef = useRef(null)

  const showList = open && value.trim().length > 0

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    setHighlight(0)
  }, [value, suggestions])

  useEffect(() => {
    if (!open) return
    function onDoc(e) {
      if (rootRef.current?.contains(e.target)) return
      if (!value?.trim()) setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    return () => document.removeEventListener("mousedown", onDoc)
  }, [open, value])

  function clear() {
    onChange("")
    inputRef.current?.focus()
  }

  function pick(place) {
    if (!place) return
    onPick?.(place)
    onChange(place.name ?? "")
    setOpen(false)
  }

  function submitFirst() {
    if (!suggestions.length) return
    const idx = Math.min(highlight, suggestions.length - 1)
    pick(suggestions[idx])
  }

  return (
    <div
      ref={rootRef}
      className={`pointer-events-auto relative flex h-10 items-center justify-end ${className}`}
    >
      {showList ? (
        <div className="absolute bottom-[calc(100%+6px)] right-0 z-[20] w-[min(calc(100vw-2rem),18rem)] overflow-hidden rounded-xl border border-[var(--color-line)] bg-white shadow-xl sm:w-72">
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {suggestions.length === 0 ? (
              <li className="px-3 py-2 text-xs text-[var(--color-ink-soft)]">검색 결과 없음</li>
            ) : (
              suggestions.map((place, i) => (
                <li key={place.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === highlight}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(place)}
                    className={`flex w-full flex-col px-3 py-2 text-left ${
                      i === highlight ? "bg-[#eef1f3]" : "hover:bg-[#f7f8f9]"
                    }`}
                  >
                    <span className="truncate text-xs font-semibold text-[var(--color-ink)]">
                      {place.name}
                    </span>
                    {place.address ? (
                      <span className="truncate text-[10px] text-[var(--color-ink-soft)]">
                        {place.address}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      <div
        className={`flex h-10 items-center overflow-hidden rounded-full border border-white/70 bg-white/95 shadow-md backdrop-blur-sm transition-[width] duration-300 ease-out ${
          open ? "w-[min(calc(100vw-2rem),18rem)] sm:w-72" : "w-10"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex size-10 shrink-0 items-center justify-center text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
          aria-label={placeholder}
          title={placeholder}
        >
          <Search className="size-4" strokeWidth={2.2} aria-hidden />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => {
            if (!value?.trim()) setOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (value) onChange("")
              else {
                setOpen(false)
                inputRef.current?.blur()
              }
              return
            }
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setHighlight((h) => Math.min(h + 1, Math.max(suggestions.length - 1, 0)))
              return
            }
            if (e.key === "ArrowUp") {
              e.preventDefault()
              setHighlight((h) => Math.max(h - 1, 0))
              return
            }
            if (e.key === "Enter") {
              e.preventDefault()
              submitFirst()
            }
          }}
          placeholder={placeholder}
          className={`min-w-0 flex-1 bg-transparent text-xs text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]/70 ${
            open ? "pr-1 opacity-100" : "w-0 p-0 opacity-0"
          }`}
        />

        {open && value ? (
          <button
            type="button"
            onClick={clear}
            className="mr-1.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-soft)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
            aria-label="지우기"
          >
            <X className="size-3.5" strokeWidth={2.2} />
          </button>
        ) : null}
      </div>
    </div>
  )
}
