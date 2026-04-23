/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#fdf6ee',
          100: '#fae8d0',
          200: '#f4cfa0',
          300: '#ecaf63',
          400: '#e28e35',
          500: '#c97420',
          600: '#b87333',
          700: '#8f541d',
          800: '#73431c',
          900: '#5f391a',
        },
      },
    },
  },
  plugins: [],
}
