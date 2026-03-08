/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#ec4899',
        secondary: '#f472b6',
        'bg-dark': '#2b1024',
        'bg-light': '#fff5fb',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Noto Sans', 'sans-serif'],
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
      },
    },
  },
  plugins: [],
}
