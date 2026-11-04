/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fbf7f2',
        ink: '#1d1a22',
        muted: '#5e5a66',
        accent: '#ff5d3b',
        violet: '#7c5cff',
        card: '#ffffff',
      },
      fontFamily: {
        sans: ['Figtree', 'sans-serif'],
        display: ['Bricolage Grotesque', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(29, 26, 34, 0.06)',
      },
    },
  },
  plugins: [],
};
