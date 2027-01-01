/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      /* Midnight-navy rooftop palette — semantic tokens (single source of
         truth lives in src/index.css :root as CSS custom properties) */
      colors: {
        void: '#050914',
        canvas: '#080d1a',
        surface: '#0e172a',
        elevated: '#15223d',
        primary: '#6ca6ff',
        ice: '#cfe3ff',
        violet: '#7b6dff',
        violettext: '#9c92ff',
        amber: '#f0b36a',
        silver: '#a6b6d4',
        muted: '#8296ba',
        moon: '#eef4ff',
      },
      boxShadow: {
        'glow-blue': '0 0 28px rgba(108, 166, 255, 0.22)',
        'glow-violet': '0 0 28px rgba(123, 109, 255, 0.20)',
      },
      backgroundImage: {
        signature: 'linear-gradient(90deg, #6ca6ff 0%, #7b6dff 62%, #cfe3ff 100%)',
        'accent-bar': 'linear-gradient(90deg, #cfe3ff 0%, #6ca6ff 45%, #7b6dff 100%)',
      },
    },
  },
  plugins: [],
}
