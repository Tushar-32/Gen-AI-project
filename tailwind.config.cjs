/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          sand: '#EFE5CF',
          cream: '#EFE5CF',
          tangerine: '#F68C1E',
          orange: '#DE6B10',
          navy: '#15284E',
          dark: '#0F1E3D',
          darker: '#0B152C',
          card: '#15284E',
          cardHover: '#1E3769',
          border: 'rgba(239, 229, 207, 0.20)',
          borderGlow: 'rgba(246, 140, 30, 0.55)',
        },
        navy: {
          900: '#0B152C',
          800: '#0F1E3D',
          700: '#15284E',
          600: '#1E3769',
        },
        cyan: {
          300: '#F7EFE0',
          400: '#F68C1E',
          500: '#F68C1E',
          600: '#DE6B10',
          800: '#9A4809',
          950: '#15284E',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
