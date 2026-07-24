import StatusBadge from "../ui/StatusBadge"
import { FACILITY_NEEDS, getRegion } from "../../data/mockData"

export default function DetailPanel({ place }) {
  if (!place) {
    return (
      <aside className="panel flex h-full flex-col justify-center rounded-2xl p-6 text-center shadow-sm">
        <p className="font-display text-lg font-bold">상세 정보</p>
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
          지도에서 음식점·지원시설을 선택하면
          <br />
          접근성·두리발 수요 정보가 표시됩니다.
        </p>
      </aside>
    )
  }

  const region = getRegion(place.regionId)

  return (
    <aside className="panel flex h-full flex-col rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
            {region?.name} · {place.category}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold leading-tight">{place.name}</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{place.address}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">운영 {place.hours}</p>
        </div>
        <StatusBadge status={place.status} />
      </div>

      <p className="mt-3 rounded-xl bg-[var(--color-sand)] px-3 py-2 text-sm text-[var(--color-ink-soft)]">
        {place.note}
      </p>

      {place.facilities ? (
        <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white/70 px-3">
          {FACILITY_NEEDS.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-[var(--color-ink-soft)]">{f.label}</span>
              <StatusBadge status={place.facilities[f.id] ?? "UNKNOWN"} size="sm" />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4 rounded-xl bg-[var(--color-sea-deep)] p-4 text-white">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-white/70 uppercase">
          두리발 수요 데이터
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[10px] text-white/70">완료 운행 수요</p>
            <p className="font-num text-2xl font-bold">{place.duribalDemand ?? "—"}</p>
          </div>
          <div>
            <p className="text-[10px] text-white/70">하차 후 도보</p>
            <p className="font-num text-2xl font-bold">{place.duribalWalkMin ?? "—"}분</p>
          </div>
        </div>
      </div>

      <p className="mt-auto pt-4 text-xs text-[var(--color-ink-soft)]">
        좌표{" "}
        <span className="font-num">
          {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
        </span>
        {" · "}검증일 {place.verifiedAt ?? "미검증"}
      </p>
    </aside>
  )
}
