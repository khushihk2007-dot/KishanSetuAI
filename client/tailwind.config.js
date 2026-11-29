/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        kisan: {
          green: {
            50: '#F0FDF4',
            100: '#DCFCE7',
            500: '#22C55E',
            600: '#16A34A',
            700: '#15803D', // Primary Brand Green
            800: '#166534',
            900: '#14532D',
          },
          amber: {
            50: '#FFFBEB',
            100: '#FEF3C7',
            500: '#F59E0B',
            600: '#D97706', // Harvest Gold
            700: '#B45309',
          },
          soil: {
            100: '#F5EBE1',
            500: '#B45309',
            700: '#9A3412', // Terra Cotta
            900: '#7C2D12',
          },
          cream: '#FDFBF7', // Low eye-strain rural surface
        },
      },
    },
  },
  plugins: [],
}
