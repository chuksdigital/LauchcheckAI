/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f4fa",
          100: "#dce5f3",
          200: "#c0d0e8",
          300: "#94b0d8",
          400: "#6289c4",
          500: "#3f6aae",
          600: "#2f5292",
          700: "#284277",
          800: "#243963",
          900: "#0b1b3a",
          950: "#070f22"
        },
        brand: {
          50: "#eef6ff",
          100: "#d9ebff",
          200: "#bcdcff",
          300: "#8ec6ff",
          400: "#59a5ff",
          500: "#3382ff",
          600: "#1b61f5",
          700: "#144be1",
          800: "#173db6",
          900: "#19388f"
        },
        accent: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"]
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,27,58,0.06), 0 4px 16px rgba(11,27,58,0.06)",
        lift: "0 4px 12px rgba(11,27,58,0.08), 0 12px 32px rgba(11,27,58,0.10)"
      }
    }
  },
  plugins: []
};
