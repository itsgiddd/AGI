/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-page': '#0A0E1A',
        'bg-card': '#0F1629',
        'border-card': '#1E2D4A',
        'green-trade': '#10B981',
        'red-trade': '#EF4444',
        'blue-accent': '#3B82F6',
      }
    },
  },
  plugins: [],
}
