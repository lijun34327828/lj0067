/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      colors: {
        garden: {
          dark: '#2d5a27',
          DEFAULT: '#4a7c43',
          light: '#7cb342',
          pale: '#c5e1a5',
        },
        wood: {
          dark: '#5d4037',
          DEFAULT: '#8b6914',
          light: '#a1887f',
          pale: '#d7ccc8',
        },
        cream: {
          DEFAULT: '#faf3e0',
          dark: '#f5e6c8',
        },
        pool: '#1e88e5',
        flower: {
          pink: '#e91e63',
          orange: '#ff9800',
        },
      },
      boxShadow: {
        'wood': '0 4px 0 #5d4037, 0 6px 12px rgba(0,0,0,0.3)',
        'wood-hover': '0 6px 0 #5d4037, 0 8px 16px rgba(0,0,0,0.4)',
        'component': '0 4px 12px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
      },
      backgroundImage: {
        'wood-texture': 'linear-gradient(135deg, #a1887f 0%, #8d6e63 25%, #a1887f 50%, #8d6e63 75%, #a1887f 100%)',
        'grass-texture': 'repeating-linear-gradient(45deg, #4a7c43 0px, #4a7c43 2px, #558b2f 2px, #558b2f 4px)',
      },
      keyframes: {
        'bounce-in': {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '60%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'confetti-fall': {
          '0%': { transform: 'translateY(-100vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px #ffd700' },
          '50%': { boxShadow: '0 0 20px #ffd700, 0 0 30px #ffd700' },
        },
      },
      animation: {
        'bounce-in': 'bounce-in 0.4s ease-out',
        'confetti-fall': 'confetti-fall 3s linear forwards',
        'pulse-glow': 'pulse-glow 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
