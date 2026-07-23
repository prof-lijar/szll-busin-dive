# Frontend Coding Standards & React Conventions

## 1. Functional React Components
- Use modern React 18 functional components with hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
- Props must be clean and explicitly documented.

## 2. TailwindCSS Rules
- Never write inline styles unless computing dynamic CSS variables or Leaflet z-indexes.
- Use predefined Tailwind classes matching the project design system (`bg-slate-900`, `text-cyan-400`, `rounded-xl`).

## 3. PWA Capabilities
- Manifest configuration is served at `/manifest.json`.
- Service worker registration is handled in `index.html`.

## 4. API Calls
- Store `VITE_API_URL` environment variable.
- Fallback gracefully when backend API is starting up or returning empty lists.
