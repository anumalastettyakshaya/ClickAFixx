/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2933",
        // Palette: #123458 / #4B8B9B / #86C89B / #F1F7B5
        navy: "#123458",
        teal: "#4B8B9B",
        mint: "#86C89B",
        lime: "#F1F7B5",
        brand: { DEFAULT: "#4B8B9B", dark: "#123458", light: "#E8F4EC" },
        sand: "#F6F9E6",
      },
    },
    borderRadius: {
      none: "0",
      sm: "4px",
      DEFAULT: "6px",
      md: "6px",
      lg: "8px",
      xl: "10px",
      "2xl": "12px",
      "3xl": "14px",
      full: "9999px",
    },
  },
  plugins: [],
};
