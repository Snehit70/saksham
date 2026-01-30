import type { Config } from "tailwindcss";

const config = {
  darkMode: "class",
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "#FFFEF0", // Warm off-white
        foreground: "#000000", // Pure black
        primary: {
          DEFAULT: "#FF5C00", // Bold orange
          foreground: "#000000",
        },
        secondary: {
          DEFAULT: "#3300FF", // Electric blue
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#FF0000", // Pure red
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#E5E5E5", // Light gray
          foreground: "#000000",
        },
        accent: {
          DEFAULT: "#FFEE00", // Bright yellow
          foreground: "#000000",
        },
        popover: {
          DEFAULT: "#FFFEF0",
          foreground: "#000000",
        },
        card: {
          DEFAULT: "#FFFEF0",
          foreground: "#000000",
        },
      },
      borderRadius: {
        lg: "0px",
        md: "0px",
        sm: "0px",
        DEFAULT: "0px",
      },
      boxShadow: {
        'brutal': '4px 4px 0 0 #000000',
        'brutal-lg': '8px 8px 0 0 #000000',
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "sans-serif"], // Using Geist as placeholder for Space Grotesk
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
