/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        poker: {
          green: {
            DEFAULT: '#0B5D1E',
            light: '#0F7B27',
            dark: '#083F15',
          },
          felt: '#0B5D1E',
          chip: {
            white: '#F5F5F5',
            red: '#DC2626',
            blue: '#2563EB',
            green: '#16A34A',
            black: '#171717',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
