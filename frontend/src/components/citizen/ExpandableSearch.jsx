import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

/** 원형 → 가로로 늘어나는 검색바 */
export default function ExpandableSearch({
  value,
  onChange,
  placeholder = "장소·주소 검색",
  className = "",
}) {
  const [open, setOpen] = useState(false)
  const inputRef = useRef(null)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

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

  return (
    <div
      ref={rootRef}
      className={`pointer-events-auto relative flex h-10 items-center justify-end ${className}`}
    >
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
