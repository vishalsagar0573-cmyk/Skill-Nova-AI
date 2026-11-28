/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Cinzel', 'serif'],
        display: ['Cinzel', 'serif'],
      },
      colors: {
        // Semantic Theme Tokens (mapped to CSS variables)
        'app-bg': 'var(--color-app-bg)',
        'card-bg': 'var(--color-card-bg)',
        'card-secondary': 'var(--color-card-secondary)',
        'sidebar-bg': 'var(--color-sidebar-bg)',
        'header-bg': 'var(--color-header-bg)',
        'border-theme': 'var(--color-border)',
        'border-subtle': 'var(--color-border)',
        primary: 'var(--color-primary)',
        'primary-hover': 'var(--color-primary-hover)',
        secondary: 'var(--color-secondary)',
        'text-main': 'var(--color-text-main)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted': 'var(--color-text-muted)',
        'input-bg': 'var(--color-input-bg)',
        'input-border': 'var(--color-input-border)',

        // Brand Palette Standards
        'gold-primary': '#C6A16A',
        'gold-light': '#D4AF78',
        'gold-dark': '#B58B52',
        'gold-hover': '#9E743D',
        'charcoal-bg': '#111111',
        'charcoal-surface': '#171717',
        'charcoal-card': '#1D1D1D',
        'charcoal-secondary': '#252525',
        'ivory-bg': '#F3EDE2',
        'ivory-surface': '#F8F4EC',
        'ivory-card': '#FFFCF6',
        'ivory-secondary': '#F0E7D9',
        'gold-accent': '#986D32',
        'gold-highlight': '#B58B52',
        'border-light': '#DCCBB1',

        // Preserved legacy tokens mapped to cohesive design tokens
        'ai-accent': "#C6A16A",
        'ai-secondary': "#D4AF78",
        'career-success': "#C6A16A",
        'status-warning': "#D4AF78",
        'status-danger': "#A04A4A",
      },
      boxShadow: {
        'theme-card': 'var(--color-card-shadow)',
        'theme-hover': '0 12px 30px -4px rgba(0, 0, 0, 0.12)',
      }
    },
  },
  plugins: [],
}
