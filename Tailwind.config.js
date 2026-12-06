/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0e0f',
        surface: '#11181a',
        'surface-2': '#17222a',
        'surface-3': '#1f2d38',
        border: '#1e2a35',
        primary: {
          DEFAULT: '#14b8a6',
          glow: '#2dd4bf',
          dark: '#0f766e'
        },
        accent: '#06b6d4',
        gold: '#d4af37',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        muted: '#94a3b8'
      },
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 24px rgba(20, 184, 166, 0.35)',
        'glow-sm': '0 0 12px rgba(20, 184, 166, 0.25)',
        card: '0 4px 24px rgba(0, 0, 0, 0.4)'
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)',
        'primary-gradient-soft': 'linear-gradient(135deg, rgba(20,184,166,0.15) 0%, rgba(6,182,212,0.08) 100%)'
      }
    }
  },
  plugins: []
};
