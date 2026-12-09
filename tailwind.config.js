/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14213d',
        brand: '#246bfe',
        mint: '#dff8ef',
      },
      boxShadow: {
        soft: '0 18px 55px rgba(24, 46, 86, 0.10)',
      },
    },
  },
  plugins: [],
}
