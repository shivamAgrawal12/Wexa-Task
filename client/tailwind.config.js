/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#141F19",
          light: "#1C2B22",
          lighter: "#24382C",
        },
        bone: {
          DEFAULT: "#EDE6D6",
          dim: "#B9B2A2",
          faint: "#8A8577",
        },
        moss: {
          DEFAULT: "#8AAE79",
          bright: "#A9CB98",
          dim: "#526B48",
        },
        rust: {
          DEFAULT: "#C97D3D",
          bright: "#E39A5B",
          dim: "#7A4A22",
        },
        root: "#C9B896",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "root-texture":
          "radial-gradient(circle at 20% 20%, rgba(138,174,121,0.06), transparent 40%), radial-gradient(circle at 80% 60%, rgba(201,125,61,0.05), transparent 45%)",
      },
    },
  },
  plugins: [],
};
