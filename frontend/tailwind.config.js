/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        police: {
          bg: '#050B14',
          card: 'rgba(14, 41, 75, 0.45)',
          cardBorder: '#1E4E8C',
          cyan: '#00E5FF',
          blue: '#2979FF',
          dark: '#0B1E36',
          navy: '#0B3C5D',
          hover: '#1565C0',
          accent: '#00BCD4'
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
