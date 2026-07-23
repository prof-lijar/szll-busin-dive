# Frontend AI Agent Rules & Workflow Instructions

1. **Design Integrity**: Always align new component UI with the dark glassmorphic theme defined in `design.md`.
2. **Iconography**: Use `lucide-react` icons exclusively for visual consistency.
3. **Accessibility**: All buttons and sliders must include `aria-label` or `id` attributes for screen readers and automated testing.
4. **Mock Data Fallback**: Components must render clean fallback/empty states when map data is loading or offline.
5. **No Direct DOM Mutations**: Always manipulate map state or timeline playhead via React state or refs.
