/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Plus Jakarta Sans', 'sans-serif'] },
      borderRadius: { DEFAULT: '12px' },
      colors: {
        accent: '#FF5C00',
        'accent-hover': '#E04E00',
        success: '#00D4AA',
        warning: '#FFB800',
        danger: '#FF4D6D',
        info: '#3B82F6',
      },
    },
  },
  plugins: [],
}
