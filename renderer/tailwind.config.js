const colors = require('tailwindcss/colors')

module.exports = {
  content: [
    './renderer/pages/**/*.{js,ts,jsx,tsx}',
    './renderer/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        white: colors.white,
        gray: colors.gray,
        blue: colors.blue,
        green: colors.green,
        purple: colors.purple,
        orange: colors.orange,
      },
    },
  },
  plugins: [],
}
