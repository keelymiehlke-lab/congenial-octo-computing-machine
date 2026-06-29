/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: '#FDFBF7',
          aged: '#F4EFE6',
        },
        midnight: {
          DEFAULT: '#0A1128',
          rich: '#001F3F',
        },
        'deep-navy': '#040816',
        taupe: {
          DEFAULT: '#8D8477',
          light: '#B4ADA3',
        },
        charcoal: {
          DEFAULT: '#2C2C2C',
          muted: '#5A5A5A',
        },
        gold: {
          DEFAULT: '#D4AF37',
          bright: '#FFD700',
        },
        soft: {
          white: '#E0E0E0',
          silver: '#B0B0B0',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        scripture: ['Lora', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
