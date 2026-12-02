import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: "#FAF7F2",
          warm: "#F3EDE4",
          border: "#E5DDD0",
        },
        charcoal: {
          DEFAULT: "#1C2320",
          soft: "#49534E",
          muted: "#707B75",
        },
        terracotta: {
          DEFAULT: "#C86446",
          dark: "#AE5034",
          blush: "#F5E4DC",
        },
        sage: {
          DEFAULT: "#6D7E6E",
          soft: "#EBF0EB",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
