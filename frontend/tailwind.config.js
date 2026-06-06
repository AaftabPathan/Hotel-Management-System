/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fbf7f0',
          100: '#f4eae1',
          200: '#e9d5c3',
          300: '#dab69c',
          400: '#ca9473',
          500: '#bf7c54',
          600: '#b26543',
          700: '#945036',
          800: '#77422f',
          900: '#603729',
          950: '#341c14',
        },
        luxury: {
          gold: '#C5A880',
          dark: '#1A1A1A',
          charcoal: '#2D2D2D',
          beige: '#F5EFEB'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}
