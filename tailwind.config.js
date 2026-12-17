/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        plantain: { DEFAULT: "#ffd23f", 50: "#fff8db", 100: "#ffefb0" },
        pepper: { DEFAULT: "#d7261e", dark: "#a81b15" },
        ink: { DEFAULT: "#161616", soft: "#4b4b4b" },
      },
      fontFamily: {
        sans: ['"Archivo"', "system-ui", "sans-serif"],
        wide: ['"Archivo"', "system-ui", "sans-serif"],
      },
      borderWidth: { 3: "3px" },
    },
  },
  plugins: [],
};
