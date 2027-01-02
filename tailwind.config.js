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
        ink: '#1E293B',
        navy: '#0B1220',
        brand: '#2563EB',
        cyan: '#06B6D4',
        surface: '#F7F9FC',
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem' },
      boxShadow: {
        soft: '0 2px 16px rgba(11, 18, 32, 0.05)',
        float: '0 18px 44px rgba(11, 18, 32, 0.16)',
      },
    },
  },
  plugins: [],
};
