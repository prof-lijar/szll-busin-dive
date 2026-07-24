import { useEffect, useMemo, useState } from "react"
import AdminLayout from "../../layouts/AdminLayout"
import MapFilters from "../../components/dashboard/map/MapFilters"
import GridMap from "../../components/dashboard/map/GridMap"
import CellDetailPanel from "../../components/dashboard/map/CellDetailPanel"
import CellList from "../../components/dashboard/map/CellList"
import StatusBadge from "../../components/ui/StatusBadge"
import { MAP_GRID_META } from "../../data/mapGridMock"
import { fetchGapMapCells, requestFieldVerification } from "../../api/mapGridApi"
import { formatMessage, useLocale } from "../../i18n/LocaleContext"

const initialFilters = {
  region: "songjeong",
  wheelchair: "all",
  timeSlot: "all",
  facilityTypes: ["barrierFree", "restroom", "parking", "charging", "elevator"],
}

export default function MapPage() {
  const { t } = useLocale()
  const [filters, setFilters] = useState(initialFilters)
  const [selectedId, setSelectedId] = useState("SJ-R1C2")
  const [pageState, setPageState] = useState("loading")
  const [cells, setCells] = useState([])
  const [meta, setMeta] = useState(MAP_GRID_META)
  const [periodLabel, setPeriodLabel] = useState("2026-07-01 ~ 2026-07-20")
  const [verifyMsg, setVerifyMsg] = useState("")
  const [previewState, setPreviewState] = useState(null)

  useEffect(() => {
    let cancelled = false
    setPageState("loading")

    fetchGapMapCells({
      region: filters.region,
      wheelchair: filters.wheelchair,
      timeSlot: filters.timeSlot,
      from: "2026-07-01",
      to: "2026-07-20",
    })
      .then((res) => {
        if (cancelled) return
        setCells(res.cells ?? [])
        setMeta(res.meta ?? MAP_GRID_META)
        setPeriodLabel(res.meta?.periodLabel ?? periodLabel)
        setPageState(res.state ?? "success")
      })
      .catch(() => {
        if (!cancelled) setPageState("error")
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.region, filters.wheelchair, filters.timeSlot])

  const visibleState = previewState ?? pageState

  const displayCells = useMemo(() => {
    if (visibleState === "empty") return []
    return cells
  }, [cells, visibleState])

  const selected = displayCells.find((c) => c.id === selectedId) ?? null

  useEffect(() => {
    if (!displayCells.some((c) => c.id === selectedId) && displayCells[0]) {
      setSelectedId(displayCells[0].id)
    }
  }, [displayCells, selectedId])

  async function handleVerify(cell) {
    await requestFieldVerification(cell.id)
    setVerifyMsg(formatMessage(t.mapPage.verifyQueued, { id: cell.id }))
    window.setTimeout(() => setVerifyMsg(""), 2800)
  }

  const regionLabel =
    meta.regionId === "songjeong"
      ? t.mapPage.regionSongjeong
      : meta.regionLabel ?? t.mapPage.regionSongjeong

  return (
    <AdminLayout
      title={t.mapPage.title}
      subtitle={formatMessage(t.mapPage.subtitle, {
        region: regionLabel,
        grid: meta.gridSizeM ?? 250,
        version: meta.dataVersion ?? "-",
      })}
      headerActions={
        <div className="flex items-center gap-2">
          <StatusBadge status={visibleState} size="sm" />
          <select
            className="hidden h-8 rounded-lg border border-[var(--color-line)] bg-white px-2 text-xs sm:block"
            value={previewState ?? pageState}
            onChange={(e) => {
              const v = e.target.value
              if (["loading", "success", "empty", "error"].includes(v)) {
                setPreviewState(v)
              }
            }}
            title={t.mapPage.loadingHint}
          >
            <option value="loading">loading</option>
            <option value="success">success</option>
            <option value="empty">empty</option>
            <option value="error">error</option>
          </select>
        </div>
      }
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
        <MapFilters filters={filters} onChange={setFilters} periodLabel={periodLabel} />

        {verifyMsg ? (
          <p className="rounded-xl bg-[var(--color-pass-bg)] px-4 py-2 text-sm font-medium text-[var(--color-pass)]">
            {verifyMsg}
          </p>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.9fr)]">
          <div className="flex flex-col gap-4">
            <GridMap
              cells={displayCells}
              cols={meta.cols ?? 8}
              rows={meta.rows ?? 6}
              selectedId={selectedId}
              onSelect={setSelectedId}
              activeFacilityTypes={filters.facilityTypes}
              pageState={visibleState}
            />
            {visibleState === "success" ? (
              <CellList cells={displayCells} selectedId={selectedId} onSelect={setSelectedId} />
            ) : null}
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start">
            <CellDetailPanel
              cell={visibleState === "success" ? selected : null}
              onRequestVerify={handleVerify}
            />
          </div>
        </div>

        <section className="panel rounded-2xl px-4 py-3 text-xs text-[var(--color-ink-soft)] shadow-sm">
          <p>
            <strong className="text-[var(--color-ink)]">{t.mapPage.legendTitle}</strong> ·{" "}
            {t.mapPage.legendBody}
          </p>
        </section>
      </div>
    </AdminLayout>
  )
}
