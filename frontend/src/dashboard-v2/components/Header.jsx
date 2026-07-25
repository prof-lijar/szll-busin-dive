import { useDashboard } from "../state/DashboardContext"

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

export default function Header() {
  const { viewMode, setViewMode, overlay, setOverlay, showChargerRadius, setShowChargerRadius } =
    useDashboard()

  return (
    <header className="flex items-center gap-4 px-6 py-3.5 border-b border-[var(--ab-hairline-soft)] bg-white">
      <div className="mr-auto">
        <h1 className="text-[20px] font-semibold tracking-[-0.2px] text-[var(--ab-ink)]">
          외출완성지수 <span className="text-[var(--ab-primary)]">·</span> 해운대구
        </h1>
        <p className="text-[12px] text-[var(--ab-muted)]">
          교통약자 이동수요 × 무장애 인프라 — 접근성 사각지대 대시보드
        </p>
      </div>

      <PillGroup
        options={[
          { value: "dong", label: "행정동" },
          { value: "grid", label: "격자" },
        ]}
        value={viewMode}
        onChange={setViewMode}
      />
      <PillGroup
        options={[
          { value: "gap", label: "갭 지수" },
          { value: "cancel", label: "취소율" },
        ]}
        value={overlay}
        onChange={setOverlay}
      />
      <button
        onClick={() => setShowChargerRadius(!showChargerRadius)}
        className={`dbv2-pill px-3.5 py-1.5 text-[13px] font-medium border ${
          showChargerRadius
            ? "bg-[#fff7e0] border-[#ffb400] text-[#8a6100]"
            : "bg-white border-[var(--ab-hairline)] text-[var(--ab-muted)] hover:border-[var(--ab-ink)]"
        }`}
      >
        ⚡ 충전 사각지대
      </button>
    </header>
  )
}
