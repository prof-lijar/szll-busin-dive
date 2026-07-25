import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import { REGIONS } from "../../data/mockData"
import { enumLabel, useLocale } from "../../i18n/LocaleContext"

/** 맵과 동일 — 전체 구 목록 드롭다운 (value = 구 이름 or "all") */
export default function RegionFilter({ value, onChange, className = "" }) {
  const { t } = useLocale()
  const p = t.facilityAnalysisPage
  const [open, setOpen] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })
  const rootRef = useRef(null)
  const btnRef = useRef(null)
  const menuRef = useRef(null)

  const selectedLabel =
    value === "all"
      ? (p?.regionAll ?? "전체")
      : enumLabel(
          t,
          "region",
          REGIONS.find((r) => r.name === value)?.id ?? value,
          value,
        )

  function updatePosition() {
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    setMenuPos({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    })
  }

  useEffect(() => {
    if (!open) return
    updatePosition()
    function onDoc(e) {
      const target = e.target
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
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

  function pick(next) {
    onChange(next)
    setOpen(false)
  }

  const menu = open
    ? createPortal(
        <ul
          ref={menuRef}
          role="listbox"
          style={{
            position: "fixed",
            top: menuPos.top,
            left: menuPos.left,
            width: menuPos.width,
            zIndex: 10000,
          }}
          className="max-h-[min(50vh,280px)] overflow-y-auto rounded-xl border border-[var(--color-line)] bg-white py-1 shadow-xl"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === "all"}
              onClick={() => pick("all")}
              className={`flex w-full px-2.5 py-1.5 text-left text-xs ${
                value === "all"
                  ? "bg-[#eef1f3] font-semibold text-[var(--color-ink)]"
                  : "text-[var(--color-ink)] hover:bg-[#f7f8f9]"
              }`}
            >
              {p?.regionAll ?? "전체"}
            </button>
          </li>
          {REGIONS.map((r) => {
            const label = enumLabel(t, "region", r.id, r.name)
            const on = value === r.name
            return (
              <li key={r.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => pick(r.name)}
                  className={`flex w-full px-2.5 py-1.5 text-left text-xs ${
                    on
                      ? "bg-[#eef1f3] font-semibold text-[var(--color-ink)]"
                      : "text-[var(--color-ink)] hover:bg-[#f7f8f9]"
                  }`}
                >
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
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-w-[7.5rem] items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-white px-2 py-1.5 text-xs shadow-sm outline-none hover:bg-[var(--color-sand)]"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="font-semibold text-[var(--color-ink-soft)]">
          {p?.regionLabel ?? "지역"}
        </span>
        <span className="font-semibold text-[var(--color-ink)]">{selectedLabel}</span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-[var(--color-ink-soft)] transition ${open ? "rotate-180" : ""}`}
          strokeWidth={2.2}
          aria-hidden
        />
      </button>
      {menu}
    </div>
  )
}
