/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff", 100: "#d9e6ff", 200: "#bcd3ff", 300: "#8eb8ff",
          400: "#5991ff", 500: "#3368ff", 600: "#1c45f5", 700: "#1533e1",
          800: "#182cb6", 900: "#192b8f", 950: "#141d57",
        },
      },
    },
  },
  plugins: [],
};