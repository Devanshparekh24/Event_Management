/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4FA',
          700: '#2E5894',
          800: '#244678',
          900: '#1B365D',
          950: '#0F213E',
        },
        gold: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#D97706',
          600: '#B45309',
        },
      },
    },
  },
  plugins: [],
};
