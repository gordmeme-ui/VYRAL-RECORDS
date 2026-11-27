import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070B08",
        bg2: "#0D140F",
        card: "#121C15",
        accent: "#4ADE80",
        accent2: "#86EFAC",
        accent3: "#A3E635",
        fg: "#F0FDF4",
        muted: "#86A390",
      },
      boxShadow: {
        glow: "0 0 20px rgba(74,222,128,0.35)",
        "glow-sm": "0 0 10px rgba(74,222,128,0.25)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;