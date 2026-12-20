/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#090F24',
        surface: '#0F1836',
        surfaceAlt: '#16234B',
        ink: '#EEF6FF',
        cobalt: {
          400: '#38BDF8',
          500: '#2B7FFF',
          600: '#1D6CF2',
          700: '#1554C6',
        },
        brandCyan: {
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#06B6D4',
        },
        brandGold: {
          300: '#FDE073',
          400: '#F7C948',
          500: '#E5A924',
          600: '#C78A10',
        },
        verify: {
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
        },
      },
    },
  },
  plugins: [],
};
