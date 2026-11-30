import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "800px", // Customized 50rem / 800px breakpoint from Figma source
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    extend: {
      colors: {
        wine: {
          DEFAULT: "#76153D",
          dark: "#5D1030",
          light: "#8F1D4B",
          50: "#FAF0F4",
          100: "#F5DBE6",
          200: "#EAB8CD",
          300: "#DE8FB1",
          400: "#C52D64",
          500: "#76153D",
          600: "#631032",
          700: "#500C28",
          800: "#3D081D",
          900: "#351326",
        },
        rose: {
          DEFAULT: "#C52D64",
          accent: "#D63F76",
        },
        blush: {
          DEFAULT: "#F5C9D8",
          light: "#FBE6EE",
          border: "#F5C9D8",
        },
        cream: {
          DEFAULT: "#FFF4F3",
          light: "#FFF8EF",
          card: "#FFF4F3",
        },
        plum: {
          DEFAULT: "#351326",
          dark: "#260C1B",
          text: "#351326",
        },
        "vuna-bg": "#FFFAF7",
        "hero-backing": "#F6E5E3",
        "hero-note": "#FFF8EF",
        "trust-strip": "#F9EFEB",
        "why-section": "#F4E5E5",
        "step-numeral": "#DEC1C9",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "DM Sans", "sans-serif"],
        script: ["var(--font-la-belle)", "La Belle Aurore", "cursive"],
      },
      borderRadius: {
        "hero-arch": "220px 220px 24px 24px",
        "card-sm": "16px",
        "card-md": "20px",
        "card-lg": "24px",
      },
      boxShadow: {
        vuna: "0 10px 30px -10px rgba(118, 21, 61, 0.08)",
        "vuna-hover": "0 14px 36px -8px rgba(118, 21, 61, 0.14)",
        "vuna-card": "0 4px 20px -2px rgba(53, 19, 38, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
