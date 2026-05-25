/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: { black: '#1a1a1a', gray: '#f3f4f6', accent: 'var(--accent)' },
        trade: { up: '#22c55e', down: '#ef4444', upBg: '#f0fdf4', downBg: '#fef2f2' },
        ai: { main: '#8b5cf6', light: '#f3e8ff', dark: '#5b21b6' },
        theme: {
          bg: {
            primary: 'var(--bg-surface)',
            secondary: 'var(--bg-surface-secondary)',
            tertiary: 'var(--bg-surface-tertiary)',
          },
          text: {
            primary: 'var(--text-main)',
            secondary: 'var(--text-muted)',
            tertiary: 'var(--text-subtle)',
          },
          border: {
            primary: 'var(--border-main)',
            secondary: 'var(--border-subtle)',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      screens: { 'dt': '850px' }
    },
  },
  plugins: [],
}
