/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // The /main pages were authored against Tailwind v4 class names.
      // This project is on v3.4, so these tokens are defined here to keep
      // shadow-xs / shadow-2xs / blur-xs / slate-150 / *-4.5 / z-45 working.
      boxShadow: {
        xs: '0 1px 2px rgba(15, 34, 41, 0.04)',
        '2xs': '0 1px 1px rgba(15, 34, 41, 0.03)',
      },
      blur: { xs: '2px' },
      backdropBlur: { xs: '2px' },
      spacing: { 4.5: '1.125rem' },
      zIndex: { 45: '45' },
      colors: {
        // Flat key on purpose: a nested `slate: {150}` under extend would
        // replace the whole default slate palette in v3.
        'slate-150': '#eef2f7',
        brand: {
          dark: '#0b1120',
          card: 'rgba(15, 23, 42, 0.85)',
          accent: '#06b6d4',
          highlight: '#10b981',
          danger: '#f43f5e',
          warning: '#f59e0b',
        },
        ink: '#10232b',
        'ink-soft': '#3a5560',
        paper: '#f3f6f4',
        panel: '#ffffff',
        line: '#d5e0e4',
        sea: '#0f6b6a',
        'sea-deep': '#0a4448',
        'sea-mist': '#d7efee',
        sand: '#e8f0ea',
        pass: '#1a7f4b',
        'pass-bg': '#e4f6ec',
        unknown: '#9a6b12',
        'unknown-bg': '#fff3d6',
        fail: '#b42318',
        'fail-bg': '#fdecea',
        accent: '#e26d2a',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans KR"', 'Inter', 'sans-serif'],
        display: ['Outfit', '"IBM Plex Sans KR"', 'sans-serif'],
        num: ['Outfit', '"IBM Plex Sans KR"', 'sans-serif'],
        mono: ['Outfit', 'monospace'],
      },
    },
  },
  plugins: [],
}
