import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          950: "#0E2A1A",
          900: "#143A24",
          800: "#1F5134",
          700: "#286743",
          600: "#338253",
        },
        Chem: {
          DEFAULT: "#4ADE80",
          bright: "#22C55E",
          soft: "#86EFAC",
        },
        gold: {
          DEFAULT: "#C9A227",
          light: "#EAB308",
          soft: "#F5E6B3",
        },
        mint: "#F0F7F1",
        charcoal: "#1E2421",
        ink: "#1E2421",
      },
      fontFamily: {
        sans: ["Cairo", "Tajawal", "Segoe UI", "Tahoma", "Arial", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 40px -16px rgba(20, 58, 36, 0.18)",
        glow: "0 0 0 1px rgba(74, 222, 128, 0.28), 0 18px 50px -18px rgba(34, 197, 94, 0.35)",
        card: "0 4px 24px -8px rgba(20, 58, 36, 0.10)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
