/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        background: 'rgb(var(--background) / <alpha-value>)',
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        surface: 'rgb(var(--surface) / calc(<alpha-value> * var(--surface-a)))',
        card: 'rgb(var(--card) / calc(<alpha-value> * var(--card-a)))',
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--on-primary) / <alpha-value>)',
        positive: 'rgb(var(--positive) / <alpha-value>)',
        line: 'rgb(var(--line) / calc(<alpha-value> * var(--line-a)))',
        'muted-foreground': 'rgb(var(--muted-foreground) / <alpha-value>)',
      },
      borderColor: {
        DEFAULT: 'rgb(var(--line) / calc(<alpha-value> * var(--line-a)))',
      },
      borderRadius: {
        card: '20px',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        DEFAULT: '160ms',
      },
    },
  },
  plugins: [],
}
