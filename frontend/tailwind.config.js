/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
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
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Outfit', 'monospace']
      }
    },
  },
  plugins: [],
}
