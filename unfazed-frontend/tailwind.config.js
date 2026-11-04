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
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#16a34a',
          600: '#15803d',
          700: '#166534',
          900: '#14532d',
        },
        therapy: {
          light: '#f8fafc',
          card: '#ffffff',
          accent: '#0f766e',
          accentLight: '#ccfbf1',
          dark: '#0f172a'
        }
      }
    },
  },
  plugins: [],
}
