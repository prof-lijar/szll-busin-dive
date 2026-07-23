import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix standard Leaflet default icon paths in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Category Icon Colors
const CATEGORY_COLORS = {
  toilet: '#f43f5e',           // Rose
  parking: '#3b82f6',          // Blue
  elevator: '#a855f7',         // Purple
  charging_station: '#10b981',   // Emerald
  store: '#f59e0b',            // Amber
  restaurant: '#f97316'        // Orange
};

// Category SVG Icons for Custom Leaflet DivIcons (Sleek Compact Size)
const CATEGORY_SVGS = {
  toilet: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-2.12 0l-.88.88a1.5 1.5 0 0 0 0 2.12L6 9"/><path d="M15 6l2.5-2.5a1.5 1.5 0 0 1 2.12 0l.88.88a1.5 1.5 0 0 1 0 2.12L18 9"/><path d="M12 2v20"/><path d="M5 12h14"/></svg>`,
  parking: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`,
  elevator: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="m7 15 3-3 3 3"/><path d="m11 9 3 3 3-3"/></svg>`,
  charging_station: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  store: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>`,
  restaurant: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`
};

function createCategoryIcon(category, color) {
  const svg = CATEGORY_SVGS[category] || CATEGORY_SVGS.store;
  return L.divIcon({
    className: 'custom-poi-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 22px;
        height: 22px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #020617;
        box-shadow: 0 2px 8px ${color}80, 0 0 0 1.5px rgba(255,255,255,0.95);
        cursor: pointer;
        transition: transform 0.15s ease-in-out;
      ">
        ${svg}
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11]
  });
}

// Standard Taxi Replay Icon (Compact & Soft Transparent Glow)
const TAXI_REPLAY_ICON = L.divIcon({
  className: 'custom-taxi-marker',
  html: `
    <div style="
      position: relative;
      width: 12px;
      height: 12px;
      background-color: #ff3b00;
      border: 1.5px solid #ffffff;
      border-radius: 50%;
      box-shadow: 0 0 5px rgba(255, 59, 0, 0.4);
      cursor: pointer;
    ">
      <div style="
        position: absolute;
        top: -2px;
        left: -2px;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background-color: rgba(255, 59, 0, 0.25);
        animation: pulse-ring 1.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        pointer-events: none;
      "></div>
    </div>
  `,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
  popupAnchor: [0, -6]
});

// Wheelchair Passenger Taxi Replay Icon (Compact & Soft Transparent Amber Glow)
const TAXI_WHEELCHAIR_ICON = L.divIcon({
  className: 'custom-taxi-wheelchair-marker',
  html: `
    <div style="
      position: relative;
      width: 14px;
      height: 14px;
      background-color: #f59e0b;
      border: 1.5px solid #ffffff;
      border-radius: 50%;
      box-shadow: 0 0 6px rgba(245, 158, 11, 0.45);
      cursor: pointer;
    ">
      <div style="
        position: absolute;
        top: -2px;
        left: -2px;
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background-color: rgba(245, 158, 11, 0.3);
        animation: pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        pointer-events: none;
      "></div>
    </div>
  `,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  popupAnchor: [0, -7]
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export default function MapView({ 
  infrastructure = [], 
  trips = [], 
  selectedCategory = 'all', 
  center = [35.1786, 129.1997] 
}) {
  const filteredPOIs = selectedCategory === 'all'
    ? infrastructure
    : infrastructure.filter((poi) => poi.category === selectedCategory);

  return (
    <div className="w-full h-full relative z-10">
      <MapContainer
        center={center}
        zoom={15}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <MapRecenter center={center} />

        {/* CartoDB Dark Matter Base Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Static Barrier-Free Infrastructure Custom Compact Icon POI Markers */}
        {filteredPOIs.map((poi) => {
          const color = CATEGORY_COLORS[poi.category] || '#06b6d4';
          const icon = createCategoryIcon(poi.category, color);
          return (
            <Marker
              key={`poi-${poi.id}`}
              position={[poi.lat, poi.lng]}
              icon={icon}
              zIndexOffset={100}
            >
              <Popup className="custom-popup">
                <div className="p-1 max-w-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span 
                      className="text-[10px] font-bold uppercase px-2 py-0.5 rounded text-slate-950"
                      style={{ backgroundColor: color }}
                    >
                      {poi.category}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      Barrier-Free
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-white mb-1">
                    {poi.facility_name}
                  </h3>
                  <p className="text-xs text-slate-300 mb-2">
                    {poi.address || 'Songjeong-dong, Haeundae-gu, Busan'}
                  </p>
                  {poi.details && Object.keys(poi.details).length > 0 && (
                    <div className="border-t border-slate-700 pt-1.5 mt-1 text-[11px] grid grid-cols-2 gap-1 text-slate-400">
                      {Object.entries(poi.details).slice(0, 4).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span>{k}:</span>
                          <span className="text-white font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Dynamic Duribal Taxi Replay Drop-off Markers (ALWAYS RENDERED ON TOP via zIndexOffset=2000) */}
        {trips.map((trip) => {
          const isWheelchair = trip.wheelchair_status && (
            trip.wheelchair_status.includes('수동') || 
            trip.wheelchair_status.includes('전동') || 
            trip.wheelchair_status.toLowerCase().includes('wheelchair')
          );
          const icon = isWheelchair ? TAXI_WHEELCHAIR_ICON : TAXI_REPLAY_ICON;

          return (
            <Marker
              key={`trip-${trip.id}`}
              position={[trip.dest_lat, trip.dest_lng]}
              icon={icon}
              zIndexOffset={isWheelchair ? 2500 : 2000}
            >
              <Popup>
                <div className="p-1">
                  <div className="flex items-center gap-1.5 text-xs text-rose-400 font-bold mb-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    Duribal Drop-off Event
                  </div>
                  <p className="text-xs text-slate-200">
                    <strong className="text-white">Destination:</strong> {trip.destination_address || 'Songjeong-dong'}
                  </p>
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Date & Time:</strong> {trip.dropoff_time ? new Date(trip.dropoff_time).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'N/A'}
                  </p>
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Wheelchair:</strong> {trip.wheelchair_status || 'Standard'}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating Map Legend Overlay (Shadcn Minimalist Compact Style) */}
      <div className="absolute bottom-6 left-6 z-20 bg-slate-950/90 backdrop-blur-md p-3 rounded-lg border border-slate-800 text-xs space-y-1.5 shadow-xl">
        <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[10px] mb-1">
          Map Legend
        </h4>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-rose-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">🚽</span>
          <span>Accessible Toilets</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">🅿️</span>
          <span>Disabled Parking</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-purple-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">🛗</span>
          <span>Barrier-Free Elevators</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">⚡</span>
          <span>Wheelchair Chargers</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-amber-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">🛍️</span>
          <span>Barrier-Free Stores</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-orange-500 flex items-center justify-center text-[9px] text-slate-950 font-bold">🍽️</span>
          <span>Barrier-Free Restaurants</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300 border-t border-slate-800 pt-1.5 mt-1">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block border border-amber-300" />
          <span className="font-semibold text-amber-400">Wheelchair Passenger Dropoff</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block" />
          <span className="font-medium text-slate-300">Standard Taxi Drop-off</span>
        </div>
      </div>
    </div>
  );
}
