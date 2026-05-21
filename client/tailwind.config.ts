import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#1F1D29',
          surface: '#2a2737',
          surface2: '#332f44',
        },
        accent: {
          DEFAULT: '#1B9AAA',
          hover: '#158a99',
        },
        danger: {
          DEFAULT: '#84180b',
          hover: '#9e1d0d',
        },
        muted: 'rgba(255,255,255,0.45)',
        border: 'rgba(255,255,255,0.08)',
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
