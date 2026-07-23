# Frontend Design System & Aesthetics Guide (Shadcn-UI Inspired)

## Overview & Philosophy
The **DIVE BUSAN x SZLL Way** dashboard adheres to a **Shadcn-UI inspired, compact flat minimalist aesthetic**. 

The design strictly enforces:
1. **Zero Distracting Heavy Gradients**: Eliminate all `bg-gradient-to-...` rainbow fills in favor of clean, solid, flat surface colors (`bg-slate-950`, `bg-slate-900`, `bg-slate-100`).
2. **Clean Minimalist Typography**: High-contrast, clean typography with refined tracking (`tracking-tight` / `tracking-wider`), crisp slate text contrast (`text-slate-100`, `text-slate-300`, `text-slate-400`), and monospaced numerical data (`font-mono`).
3. **High Visual Density & Precision**: Compact padding (`py-1.5 px-2.5`), `text-xs` UI labels, rounded-md borders (`rounded-md` / `rounded-lg`), and hairline borders (`border-slate-800/80`).
4. **Subtle Flat Tint Badges**: Interactive elements and status badges use muted flat tints with high-contrast text and thin borders (e.g. `bg-cyan-500/10 text-cyan-400 border-cyan-500/30`).

---

## 🎨 Color Palette & Tokens

### Core Flat Canvas (Dark Mode)
| Element | Class / Value | Purpose |
| :--- | :--- | :--- |
| **Background Canvas** | `bg-slate-950` (`#020617`) | Main application background |
| **Panel Surface** | `bg-slate-950/90 backdrop-blur-md` | Floating headers, toolbars, sidebars |
| **Pill / Button Inactive** | `bg-slate-900/60 border border-slate-800` | Inactive filter pills, control inputs |
| **Pill / Button Active** | `bg-slate-100 text-slate-950 font-semibold` | Active filter pills (Shadcn Primary) |
| **Hairline Borders** | `border-slate-800/80` (`#334155`) | Subtle component demarcation |

### Accessible Barrier-Free POI Category Accents
| Category | Badge Accent Tint | Hex Code | Icon SVG |
| :--- | :--- | :--- | :--- |
| 🚽 **Toilets** | Rose 400 (`text-rose-400`) | `#f43f5e` | Restroom |
| 🅿️ **Disabled Parking** | Blue 400 (`text-blue-400`) | `#3b82f6` | Parking 'P' |
| 🛗 **Elevators** | Purple 400 (`text-purple-400`) | `#a855f7` | Elevator |
| ⚡ **Wheelchair Chargers** | Emerald 400 (`text-emerald-400`) | `#10b981` | Zap / Battery |
| 🛍️ **Stores** | Amber 400 (`text-amber-400`) | `#f59e0b` | Storefront |
| 🍽️ **Restaurants** | Orange 400 (`text-orange-400`) | `#f97316` | Utensils |

---

## 🔤 Clean Minimalist Typography & Scale

### Font Family Guidelines
- **Primary UI Font**: **Inter**, sans-serif (`font-sans`).
- **Data & Timestamps**: **JetBrains Mono**, **Fira Code**, `font-mono`.

### Typography Scale Table
| Hierarchy Level | Font Classes | Usage |
| :--- | :--- | :--- |
| **Brand Title** | `font-semibold text-base tracking-tight text-slate-100` | Main dashboard header title |
| **Section Heading** | `font-semibold text-xs uppercase tracking-wider text-slate-300` | Sidebar / Legend section headers |
| **Subtitle / Caption** | `text-[11px] text-slate-400` | Explanatory subtext & card descriptors |
| **Timestamps & Values** | `font-mono text-xs sm:text-sm font-semibold text-slate-100` | Replay clock & metrics |
| **Control Pill Labels** | `text-xs font-medium whitespace-nowrap` | Filter buttons & player options |

---

## 🧱 Component Layout & Compact Standards

### 1. Compact Header (`Header.jsx`)
- **Min Height**: `min-h-[4rem]` (64px).
- **Styling**: `bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80`.
- **Buttons**: Flat rounded-md buttons with `px-2.5 py-1.5 text-xs font-medium`.

### 2. Player Replay Toolbar (`TimelineSlider.jsx`)
- **Container**: `bg-slate-950/90 backdrop-blur-md rounded-xl border border-slate-800/80`.
- **Scrubber Bar**: `h-2 bg-slate-900 border border-slate-800 accent-cyan-400`.
- **Controls**: Flat `1x`, `2x`, `5x`, `10x` speed toggles, date selector dropdown, and equipment type filters.

### 3. Analytics Sidebar (`AccessibilityStats.jsx`)
- **Container**: `w-80 bg-slate-950/90 border-l border-slate-800/80 p-5`.
- **Cards**: Flat hairline-bordered cards (`bg-slate-900/90 border border-slate-800 rounded-lg p-3.5`).

---

## ✨ State Transitions & Micro-Interactions

1. **Hover Transitions**:
   - `transition-colors duration-150` on all interactive buttons and filter pills.
   - Hover: `hover:bg-slate-800/80 hover:text-slate-200`.

2. **Active / Selected States**:
   - Active filter pill: `bg-slate-100 text-slate-950 border-slate-100 font-semibold`.
