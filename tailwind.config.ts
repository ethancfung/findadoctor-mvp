import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#182126",
        muted: "#60717b",
        line: "#d8e0e4",
        panel: "#f6f8f8",
        brand: "#176b63"
      },
      boxShadow: {
        soft: "0 14px 40px rgba(24, 33, 38, 0.09)"
      }
    }
  },
  plugins: []
};

export default config;
