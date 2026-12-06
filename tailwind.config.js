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
          bg: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          accent: '#0284C7',
          accentHover: '#0369A1',
        },
      },
    },
  },
  plugins: [],
};
