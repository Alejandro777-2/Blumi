/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0E2748', deep: '#0A1D38' },
        cyan: { DEFAULT: '#3DC8FF', light: '#7FE5FF' },
        cream: '#F5F1E8',
        warm: '#FFE7A8',
        ink: { soft: '#6B7A8D' },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
