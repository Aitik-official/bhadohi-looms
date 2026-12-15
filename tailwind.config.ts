import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        headerBg: '#392014',
        pageBg: '#FAF7F2',
        bannerBg: '#E9DCC5',
        footerBg: '#E9DCC5',
        cardBg: '#F4EDE2',
        cardBorder: '#E2D5C1',
        frameBorder: '#D5C3AA',
        gold: '#C58B38',
        accent: {
          DEFAULT: '#800D18',
          hover: '#660A13',
        },
        brandText: '#392014',
        brandMuted: '#6E5A4F',
        starRed: '#800D18',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      maxWidth: {
        site: '1320px',
      },
    },
  },
  plugins: [],
};

export default config;
