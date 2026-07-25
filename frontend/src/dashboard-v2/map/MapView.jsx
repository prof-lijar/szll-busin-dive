import { MapContainer, TileLayer } from "react-leaflet"
import { useDashboard } from "../state/DashboardContext"
import ChoroplethLayer from "./ChoroplethLayer"
import GridLayer from "./GridLayer"
import FacilityLayer from "./FacilityLayer"
import ChargerCoverageLayer from "./ChargerCoverageLayer"
import MapLegend from "./MapLegend"
import LayerToggles from "../components/LayerToggles"

const CENTER = [35.19, 129.16]

export default function MapView() {
  const { viewMode, showChargerRadius, data } = useDashboard()
  const hasBoundaries = Boolean(data.boundaries)

  return (
    <div className="relative h-full w-full">
      <MapContainer center={CENTER} zoom={13} className="h-full w-full" preferCanvas>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* 동 mode: choropleth (or grid fallback). 격자 mode: demand density grid */}
        {viewMode === "dong" && hasBoundaries && <ChoroplethLayer />}
        {(viewMode === "grid" || !hasBoundaries) && <GridLayer />}
        <FacilityLayer />
        {showChargerRadius && <ChargerCoverageLayer />}
      </MapContainer>
      <LayerToggles />
      <MapLegend />
    </div>
  )
}
