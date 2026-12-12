import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/hooks/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        ff: {
          rail: "#0B0B0B",
          sidebar: "#0E0E0E",
          canvas: "#111111",
          surface: "#161616",
          elevated: "#1B1B1B",
          border: "#252525",
          accent: "#7045EA",
          accentSurface: "#1D1734",
          text: "#F2F2F2",
          secondary: "#A0A0A0",
          muted: "#707070",
        },
      },
    },
  },
  plugins: [],
};

export default config;
