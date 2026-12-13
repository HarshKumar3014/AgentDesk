/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // App (console) — light ServiceNow-ish slate
        snow: {
          50: "#f0f4f8",
          100: "#d9e2ec",
          200: "#bcccdc",
          300: "#9fb3c8",
          400: "#829ab1",
          500: "#627d98",
          600: "#486581",
          700: "#334e68",
          800: "#243b53",
          900: "#102a43",
        },
        // Marketing — dark technical (Fira / navy / run-green)
        ink: {
          950: "#0a0f1a",
          900: "#0f172a",
          800: "#1e293b",
          700: "#334155",
          600: "#475569",
          500: "#64748b",
          400: "#94a3b8",
          300: "#cbd5e1",
          200: "#e2e8f0",
        },
        run: {
          DEFAULT: "#22c55e",
          hover: "#16a34a",
          dim: "#14532d",
          glow: "rgba(34,197,94,0.35)",
        },
        accent: {
          DEFAULT: "#1976d2",
          hover: "#1565c0",
          light: "#e3f2fd",
        },
        critical: "#d32f2f",
        high: "#f57c00",
        medium: "#1976d2",
        low: "#388e3c",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Fira Sans'", "Inter", "sans-serif"],
        mono: ["'Fira Code'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(34,197,94,0.3), 0 8px 40px -8px rgba(34,197,94,0.25)",
        card: "0 1px 3px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.04)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        flow: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-dot": "pulse-dot 1.4s ease-in-out infinite",
        flow: "flow 3s linear infinite",
      },
    },
  },
  plugins: [],
};
