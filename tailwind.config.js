/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        background: "#000000",
        surface: "#050505",
        card: "#0a0a0a",
        accent: "#ffffff", // Pure white for high-end contrast
        muted: "#555555",
        brand: "#f5f5f7", // Sophisticated warm white
      },
      fontFamily: {
        sans: [
          "Outfit",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        hero: ["Fraunces", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
