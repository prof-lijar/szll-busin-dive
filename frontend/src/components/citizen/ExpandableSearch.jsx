import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

/**
 * 원형 → 가로로 늘어나는 검색바 (기존 구조 유지).
 * dropBelow: 선택장소 패널 등으로 자리 없을 때, 펼친 바만 필터 아래 행에 표시.
 */
export default function ExpandableSearch({
  value,
  onChange,
  placeholder = "장소·주소 검색",
  className = "",
  dropBelow = false,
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

  const field = (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-9 shrink-0 items-center justify-center text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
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
    </>
  )

  // 자리 부족(패널 열림): 아이콘은 위 행 고정, 펼친 바만 아래 행
  if (dropBelow) {
    return (
      <div ref={rootRef} className="pointer-events-auto contents">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`ml-auto inline-flex size-9 shrink-0 items-center justify-center self-center rounded-full border border-white/70 bg-white/95 text-[var(--color-ink-soft)] shadow-md backdrop-blur-sm transition hover:text-[var(--color-ink)] ${
            open ? "ring-2 ring-[var(--color-sea)]/25" : ""
          } ${className}`}
          aria-label={placeholder}
          aria-expanded={open}
          title={placeholder}
        >
          <Search className="size-4" strokeWidth={2.2} aria-hidden />
        </button>

        {open ? (
          <div className="pointer-events-auto order-last basis-full">
            <div className="ml-auto flex h-9 w-[min(100%,18rem)] items-center overflow-hidden rounded-full border border-white/70 bg-white/95 shadow-md backdrop-blur-sm sm:w-72">
              {field}
            </div>
          </div>
        ) : null}
      </div>
    )
  }

  // 기본: 아이콘이 그 자리에서 가로로 늘어남
  return (
    <div
      ref={rootRef}
      className={`pointer-events-auto relative flex h-9 items-center ${className}`}
    >
      <div
        className={`flex h-9 items-center overflow-hidden rounded-full border border-white/70 bg-white/95 shadow-md backdrop-blur-sm transition-[width] duration-300 ease-out ${
          open ? "w-[min(100vw-2rem,18rem)] sm:w-72" : "w-9"
        }`}
      >
        {field}
      </div>
    </div>
  )
}
