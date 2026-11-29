/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        leaf: { 50: '#EEF3EC', 100: '#DCE8D8', 600: '#2F5D46', 800: '#1E3D2E' },
        soil: { 600: '#6B4F3A', 900: '#2A2118' },
        warn: { 100: '#FBEBC8', 700: '#8A5A00' },
        stop: { 100: '#F7D9D4', 700: '#9B2C20' },
      },
      fontFamily: { sans: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'] },
    },
  },
  plugins: [],
};
