/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Thai"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        lab: {
          bg: '#F4F3EE',
          card: '#FFFFFF',
          border: '#E2DFD5',
          inset: '#ECEAE2',
          accent: '#0D9488',
          accentHover: '#0F766E',
        },
      },
    },
  },
  plugins: [],
};
