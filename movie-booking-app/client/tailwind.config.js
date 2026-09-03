/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F0F14',
        card: '#181820',
        primary: '#E50914',
        secondary: '#A1A1AA',
      }
    },
  },
  plugins: [],
}
