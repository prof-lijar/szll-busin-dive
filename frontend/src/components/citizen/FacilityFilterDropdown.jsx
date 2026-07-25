import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import { MAP_LAYERS } from "../../data/mockData"

/**
 * 전체 = 초기화(전체 선택)
 * 개별 항목 = 중복 선택 가능
 * 메뉴는 portal + fixed 로 지도/패널에 잘리지 않음
 */
export default function FacilityFilterDropdown({
  layers,
  onChange,
  labels,
  allLabel = "전체",
  className = "",
}) {
  const [open, setOpen] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0, width: 0 })
  const rootRef = useRef(null)
  const btnRef = useRef(null)
  const menuRef = useRef(null)
  const allIds = useMemo(() => MAP_LAYERS.map((l) => l.id), [])
  const isAll = layers.length === allIds.length && allIds.every((id) => layers.includes(id))

  function updatePosition() {
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    setMenuPos({
      top: rect.bottom + 6,
      right: window.innerWidth - rect.right,
      width: Math.max(rect.width, 180),
    })
  }

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
  }, [open])

  useEffect(() => {
    if (!open) return
    function onDoc(e) {
      const t = e.target
      if (rootRef.current?.contains(t) || menuRef.current?.contains(t)) return
      setOpen(false)
    }
    function onReposition() {
      updatePosition()
    }
    document.addEventListener("mousedown", onDoc)
    window.addEventListener("resize", onReposition)
    window.addEventListener("scroll", onReposition, true)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      window.removeEventListener("resize", onReposition)
      window.removeEventListener("scroll", onReposition, true)
    }
  }, [open])

  function selectAll() {
    onChange([...allIds])
  }

  function toggleItem(id) {
    if (isAll) {
      onChange([id])
      return
    }
    const next = layers.includes(id) ? layers.filter((x) => x !== id) : [...layers, id]
    if (next.length === 0 || next.length === allIds.length) {
      onChange([...allIds])
      return
    }
    onChange(next)
  }

  const summary = isAll
    ? allLabel
    : layers.map((id) => labels[id] ?? id).join(", ")

  const menu = open
    ? createPortal(
        <ul
          ref={menuRef}
          role="listbox"
          aria-multiselectable
          style={{
            position: "fixed",
            top: menuPos.top,
            right: menuPos.right,
            width: menuPos.width,
            zIndex: 10000,
          }}
          className="max-h-[min(50vh,320px)] overflow-y-auto rounded-xl border border-[var(--color-line)] bg-white py-1 shadow-xl"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={isAll}
              onClick={selectAll}
              className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium ${
                isAll
                  ? "bg-[#eef1f3] text-[var(--color-ink)]"
                  : "text-[var(--color-ink)] hover:bg-[#f7f8f9]"
              }`}
            >
              <CheckMark on={isAll} />
              {allLabel}
            </button>
          </li>
          <li className="my-1 border-t border-[var(--color-line)]" aria-hidden />
          {MAP_LAYERS.map((layer) => {
            const on = !isAll && layers.includes(layer.id)
            const label = labels[layer.id] ?? layer.label
            return (
              <li key={layer.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => toggleItem(layer.id)}
                  className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm ${
                    on
                      ? "bg-[#eef1f3] font-medium text-[var(--color-ink)]"
                      : "text-[var(--color-ink)] hover:bg-[#f7f8f9]"
                  }`}
                >
                  <CheckMark on={on} />
                  {label}
                </button>
              </li>
            )
          })}
        </ul>,
        document.body,
      )
    : null

  return (
    <div ref={rootRef} className={`relative flex items-center ${className}`}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 min-w-[9.5rem] max-w-[15rem] items-center justify-between gap-2 rounded-xl border border-[var(--color-line)] bg-white px-3.5 text-sm font-medium text-[var(--color-ink)] outline-none hover:bg-[#f7f8f9] focus:border-[#7a8a92] focus:ring-2 focus:ring-[#7a8a92]/15"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">{summary}</span>
        <ChevronDown className={`size-4 shrink-0 opacity-60 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {menu}
    </div>
  )
}

function CheckMark({ on }) {
  return (
    <span
      className={`inline-flex size-4 shrink-0 items-center justify-center rounded border text-[10px] ${
        on
          ? "border-[#5b6b75] bg-[#5b6b75] text-white"
          : "border-[var(--color-line)] bg-white text-transparent"
      }`}
      aria-hidden
    >
      ✓
    </span>
  )
}
