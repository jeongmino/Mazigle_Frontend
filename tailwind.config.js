/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./data/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        "mazigle-top": "#353d2d"
      },
      boxShadow: {
        "admin-sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
      }
    }
  },
  plugins: []
};
