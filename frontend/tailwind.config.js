/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#13ec80',
        secondary: '#ff8c42',
        'bg-dark': '#102219',
        'bg-light': '#f6f8f7',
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
