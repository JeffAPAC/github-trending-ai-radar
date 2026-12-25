/** @type {import('tailwindcss').Config} */
// Same theme the page used with the Play CDN (cdn.tailwindcss.com 3.4.17).
// Every class must appear as a complete string in these files, or it is left out.
module.exports = {
  content: ["./index.html", "./404.html", "./src/app.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans TC"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
