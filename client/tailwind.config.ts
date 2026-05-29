import type { Config } from 'tailwindcss';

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
                    400: '#AA1D0E',
                    DEFAULT: '#84180b',
                    hover: '#9e1d0d',
                },
                gold: {
                    DEFAULT: '#EDB93C',
                    hover: '#D4A430',
                    light: '#F5D06A',
                    muted: 'rgba(237,185,60,0.15)',
                },
                orange: {
                    DEFAULT: '#E07A38',
                    hover: '#C96C2E',
                    light: '#F09A5E',
                    muted: 'rgba(224,122,56,0.15)',
                },
                silver: {
                    DEFAULT: '#ADB3C2',
                    700: '#343A46',
                },
                muted: 'rgba(255,255,255,0.45)',
                border: '#3C4353',
            },
            fontFamily: {
                display: ['Outfit', 'sans-serif'],
                sans: ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
} satisfies Config;
