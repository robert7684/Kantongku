import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9f3",
          100: "#d6f1e2",
          200: "#aee2c6",
          300: "#7ecda5",
          400: "#4eb583",
          500: "#2c9d6a",
          600: "#1f7d54",
          700: "#1a6244",
          800: "#164e37",
          900: "#11402d",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
