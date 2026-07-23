# Frontend Component Architecture Specification

## Component Tree Structure
```
App
 ├── Header
 │    ├── Logo & Title (Busan Songjeong Mobility Dashboard)
 │    ├── Category Filter Toggles
 │    └── PWA Install / Status Badge
 ├── MapView
 │    ├── Leaflet Map Container (Songjeong Beach center: 35.1786, 129.1997)
 │    ├── Barrier-Free Infrastructure Markers
 │    └── Dynamic Duribal Replay Markers
 ├── TimelineSlider
 │    ├── Play / Pause Replay Button
 │    ├── Speed Toggle (1x, 2x, 5x)
 │    └── Date/Time Window Range Slider
 └── AccessibilityStats
      ├── Dynamic Blindspot Indicator
      ├── Category Counts Overview
      └── Active Duribal Dropoffs Count
```

## Component Specs

### 1. `Header.jsx`
- Props: `activeCategories` (Array), `onToggleCategory` (Func), `isPwaInstallable` (Bool), `onInstallPwa` (Func).
- Emits category filter toggles to update POI visibility on the map.

### 2. `MapView.jsx`
- Props: `infrastructure` (Array), `trips` (Array), `selectedCategory` (String), `center` (Tuple).
- Uses `leaflet` & `react-leaflet` to render custom SVG pins for POIs and animated pulses for trip drop-offs.

### 3. `TimelineSlider.jsx`
- Props: `currentTime` (Date), `isPlaying` (Bool), `onPlayToggle` (Func), `onTimeChange` (Func), `timeRange` (Object).
- Controls dynamic replay timestamp window for transit drop-off playback.

### 4. `AccessibilityStats.jsx`
- Props: `poiCounts` (Object), `activeTripsCount` (Number), `blindspotAlerts` (Array).
- Renders real-time accessibility coverage metrics and blindspot alerts.
