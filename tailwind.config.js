/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cairo', 'sans-serif'],
        body: ['"IBM Plex Sans Arabic"', 'Cairo', 'sans-serif'],
      },
      colors: {
        ink: '#3B3A5A',
        navy: '#0F172A',
        edu: '#0EA5E9',
        surface: '#F8FAFC',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 2px 14px rgba(15, 23, 42, 0.05)',
        float: '0 12px 36px rgba(15, 23, 42, 0.12)',
      },
      keyframes: {
        drift: {
          '0%': { transform: 'translate(0px, 0px) rotate(-8deg)' },
          '25%': { transform: 'translate(60px, -30px) rotate(6deg)' },
          '50%': { transform: 'translate(-40px, 45px) rotate(-4deg)' },
          '75%': { transform: 'translate(35px, 25px) rotate(9deg)' },
          '100%': { transform: 'translate(0px, 0px) rotate(-8deg)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        drift: 'drift 9s ease-in-out infinite',
        fadeUp: 'fadeUp .3s ease-out both',
      },
    },
  },
  plugins: [],
};
