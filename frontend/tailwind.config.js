/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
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
