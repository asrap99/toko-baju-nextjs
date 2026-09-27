import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      // TAMBAHKAN ANIMASI INI
      animation: {
        'bounce-short': 'bounce 0.5s ease-in-out 2', // memantul 2 kali lalu berhenti
      },
    },
  },
  plugins: [],
};
export default config;