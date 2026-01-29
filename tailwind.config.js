const { colors: defaultColors } = require('tailwindcss/defaultTheme');
/** @type {import('tailwindcss').Config} */

// Define colors
const colors = {
  ...defaultColors,
  ...{
    fade: {
      primary: '#8D97AA',
      secondary: '#79849B',
    },
    background: {
      primary: '#F1F5FE',
      secondary: '#E3EBFC',
    },
  },
};

module.exports = {
  // prefix: 'tw-',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // important: '#auxeeSection',
  theme: {
    extend: {
      fontFamily: {
        Roboto: ['Roboto'],
      },
      colors: colors,
    },
  },
  plugins: [],
};
