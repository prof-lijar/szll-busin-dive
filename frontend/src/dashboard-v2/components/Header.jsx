import { useDashboard } from "../state/DashboardContext"
import { Zap } from "lucide-react"

function PillGroup({ options, value, onChange }) {
  return (
    <div className="dbv2-pill flex bg-[var(--ab-strong)] p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`dbv2-pill px-3.5 py-1.5 text-[13px] font-medium ${
            value === o.value
              ? "bg-white text-[var(--ab-ink)] shadow-sm"
              : "text-[var(--ab-muted)] hover:text-[var(--ab-ink)]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

const VIEW_SUBTITLE = {
  map: "교통약자 이동수요 × 무장애 인프라 — 접근성 사각지대 대시보드",
  latent: "등록장애인·고령인구 × 이동수요 — 발현되지 못한 숨은 수요",
  building: "건축물대장 × 접근성 — 승강기 없는 다층 건물, 도시의 수직 장벽",
}

export default function Header() {
  const { view, viewMode, setViewMode, overlay, toggleOverlay, showChargerRadius, setShowChargerRadius } =
    useDashboard()

  const isGap = typeof overlay === "object" ? !!overlay.gap : overlay === "gap"
  const isCancel = typeof overlay === "object" ? !!overlay.cancel : overlay === "cancel"

  return (
    <header className="flex items-center gap-4 px-6 py-3.5 border-b border-[var(--ab-hairline-soft)] bg-white">
      <div className="mr-auto">
        <h1 className="text-[20px] font-semibold tracking-[-0.2px] text-[var(--ab-ink)]">
          외출완성지수 <span className="text-[var(--ab-primary)]">·</span> 해운대구
        </h1>
        <p className="text-[12px] text-[var(--ab-muted)]">
          {VIEW_SUBTITLE[view] ?? VIEW_SUBTITLE.map}
        </p>
      </div>

      {view === "map" && (
        <>
      <PillGroup
        options={[
          { value: "dong", label: "행정동" },
          { value: "grid", label: "격자" },
        ]}
        value={viewMode}
        onChange={setViewMode}
      />
      <div className="flex items-center gap-3.5 bg-[var(--ab-soft)] px-3.5 py-1.5 rounded-full border border-[var(--ab-hairline-soft)] shadow-sm">
        <label className="flex items-center gap-2 text-[13px] font-medium cursor-pointer select-none text-[var(--ab-ink)] hover:text-[var(--ab-primary)] transition-colors">
          <input
            type="checkbox"
            checked={isGap}
            onChange={() => toggleOverlay("gap")}
            className="w-4 h-4 rounded border-[var(--ab-hairline)] text-[var(--ab-primary)] focus:ring-[var(--ab-primary)] accent-[var(--ab-primary)] cursor-pointer"
          />
          갭 지수
        </label>
        <span className="text-[var(--ab-hairline)] text-[12px]">|</span>
        <label className="flex items-center gap-2 text-[13px] font-medium cursor-pointer select-none text-[var(--ab-ink)] hover:text-[var(--ab-primary)] transition-colors">
          <input
            type="checkbox"
            checked={isCancel}
            onChange={() => toggleOverlay("cancel")}
            className="w-4 h-4 rounded border-[var(--ab-hairline)] text-[var(--ab-primary)] focus:ring-[var(--ab-primary)] accent-[var(--ab-primary)] cursor-pointer"
          />
          취소율
        </label>
      </div>
      <button
        onClick={() => setShowChargerRadius(!showChargerRadius)}
        className={`dbv2-pill px-3.5 py-1.5 text-[13px] font-medium border flex items-center gap-1.5 ${
          showChargerRadius
            ? "bg-[#fff7e0] border-[#ffb400] text-[#8a6100]"
            : "bg-white border-[var(--ab-hairline)] text-[var(--ab-muted)] hover:border-[var(--ab-ink)]"
        }`}
      >
        <Zap className="w-3.5 h-3.5 text-[#ffb400]" /> 충전 사각지대
      </button>
        </>
      )}
    </header>
  )
}
