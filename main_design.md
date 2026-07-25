# Design System Specification: Explore Busan Barrier-Free Travel

This document defines the visual guidelines, typography, color system, and layout tokens based on the approved desktop prototype layout.

---

## 1. Color Palette

- **Brand Dark Blue**: `#0F2229` (Primary text headers and branding elements)
- **Active Navigation Blue**: `#1A6FEB` / `#2563EB` (Active indicators, primary CTA buttons)
- **Soft Blue Background**: `#F5F7FF` / `#EBEFF8` (Main view and container wrappers)
- **White Card Block**: `#FFFFFF` (Filter rows, categories wrapper, places cards)
- **Border Outline**: `rgba(0, 0, 0, 0.08)` (Card separators, filter pills border)
- **Accessibility Green**: `#059669` / `#10B981` (Verified step-free access and WC indicators)
- **Trending Purple**: `#7C3AED` (Badge highlight for trending places)

---

## 2. Typography & Fonts

- **Primary Font**: `Inter, system-ui, sans-serif` (Body text, filter labels, description lines)
- **Display Font**: `Outfit, var(--font-display)` (Large bold titles, hero headings, stats counts)
- **Sizes & Spacing**:
  - Main Headings (Hero): `36px` / `2.25rem` (Font weight: `800`)
  - Sub-Headings: `20px` / `1.25rem` (Font weight: `700`)
  - Card Titles: `16px` / `1rem` (Font weight: `750` / `800`)
  - Pill Labels / Sub-labels: `12px` / `0.75rem` (Font weight: `600`)

---

## 3. Component Specifications

### A. Top Navigation Header Bar
- Sticky/Fixed at the top.
- Left-aligned bridge logo + title "Explore Busan" + sub-title "Barrier-Free Travel" in secondary gray.
- Middle tab links: `Explore`, `AI Planner`, `Events`, `Community`, `Travel Guide`. Active link has a blue bottom indicator underline.
- Right-aligned language selector dropdown (English 🌐), search trigger icon, heart icon, bell notification icon, and circular user profile image.

### B. Curved Hero Section
- Curved side background layout:
  - Left card with blue-gradient profile: dark blue heading, helper subtitle, pill search input with a blue sparkles Search button, and fast search tag buttons underneath.
  - Right image: scenic photo of the beachfront Nurimaru observatory with a pinned weather card on the bottom-right of the image displaying "Today in Busan: 22°C | Sunny | Air Good".

### C. Curated Vibes Category Row
- Circular icon categories inside a horizontal scroll pane:
  - Grid icon ➔ "All"
  - Waves ➔ "Coastal Chill"
  - Mountains ➔ "Adventure"
  - Walking ➔ "Activity"
  - Palette ➔ "Art & Culture"
  - Fork & Spoon ➔ "Foodie"
  - Coffee cup ➔ "Cafe Hopping"
  - Leaf ➔ "Nature"
  - Family ➔ "Family Friendly"
  - Shopping bag ➔ "Shopping"
  - Sunset ➔ "Sunset Spots"
  - Carousel scroll right chevron button (`>`).

### D. Sorters & Filters Bar
- Left side: Pill buttons for `Filters` (with sliders icon), `Accessibility`, `Distance`, `Category`, `Travel Time`, and `Clear All`.
- Right side: Sort by selector (`Sort by: Recommended`).

### E. Popular Places Section Grid
- Header: "Popular Places in Busan" with blue sparkles icon and sub-text "Handpicked accessible spots loved by travelers".
- 5-Column places cards grid:
  - Image with round top corners and colored top-left badge ("Popular", "Accessible", "Trending").
  - Heart icon top-right.
  - Place title, category/location sub-label, star rating.
  - Accessibility feature pills (green text and background).
  - Walk/drive transit tags at the bottom.
