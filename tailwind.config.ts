import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm notebook palette — light mode
        notebook: {
          bg:        "#FEFBF3",
          surface:   "#FDF8EC",
          border:    "#E5D5A3",
          text:      "#1C1917",
          muted:     "#78716C",
          accent:    "#D97706",
          error:     "#DC2626",
          success:   "#65A30D",
        },
        // Dark mode variants (applied via .dark class)
        "notebook-dark": {
          bg:      "#1A1510",
          surface: "#211A13",
          border:  "#4A3728",
          text:    "#F5EDD8",
          muted:   "#A89880",
          accent:  "#B45309",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans:  ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display": ["32px", { lineHeight: "1.2" }],
        "heading":  ["24px", { lineHeight: "1.3" }],
        "body":     ["16px", { lineHeight: "1.6" }],
        "small":    ["13px", { lineHeight: "1.5" }],
      },
      maxWidth: {
        content: "680px",
        landing: "480px",
      },
      spacing: {
        "card-x": "24px",
        "card-y": "20px",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
      },
      keyframes: {
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
