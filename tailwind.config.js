/** @type {import('tailwindcss').Config} */
// Warna memakai variabel CSS (src/index.css) agar mode terang/gelap tidak perlu mengubah kelas di tiap halaman.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        leaf: { 50: v('leaf-50'), 100: v('leaf-100'), 600: v('leaf-600'), 800: v('leaf-800') },
        soil: { 600: v('soil-600'), 900: v('soil-900') },
        warn: { 100: v('warn-100'), 700: v('warn-700') },
        stop: { 100: v('stop-100'), 700: v('stop-700') },
        surface: v('surface'),
        // Warna identitas statis (dipakai logo/ikon)
        forest: '#1E3D2E',
        cream: '#F6F1E6',
        sage: '#A9BFA0',
        earth: '#C29A72',
      },
      fontFamily: {
        sans: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        brand: ['Lora', 'Georgia', 'Cambria', 'serif'],
      },
    },
  },
  plugins: [],
};
