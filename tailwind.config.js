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
        canvas: '#F7F9FC',
        ink: '#101B36',
        cobalt: {
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        verify: {
          600: '#0F766E',
          700: '#115E59',
        },
      },
    },
  },
  plugins: [],
};
