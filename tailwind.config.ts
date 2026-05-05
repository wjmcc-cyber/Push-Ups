import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#050505",
        panel: "#121214",
        panelAlt: "#17171B",
        line: "#26262C",
        textSoft: "#A0A0AA",
        pink: "#FF4FD8",
        pinkGlow: "#F933C2",
        goalRed: "#EF4444",
        goalOrange: "#F97316",
        goalYellow: "#FACC15",
        goalTeal: "#14B8A6",
        goalGreen: "#22C55E",
        goalGold: "#D4AF37",
        goalGrey: "#5E6068"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,79,216,0.15), 0 0 36px rgba(249,51,194,0.28)",
        soft: "0 18px 48px rgba(0,0,0,0.38)"
      },
      backgroundImage: {
        "pink-radial":
          "radial-gradient(circle at top, rgba(255,79,216,0.18), transparent 42%)",
        "app-gradient":
          "linear-gradient(180deg, rgba(255,79,216,0.07) 0%, rgba(0,0,0,0) 30%), linear-gradient(180deg, #09090B 0%, #040405 100%)"
      }
    }
  },
  plugins: []
};

export default config;
