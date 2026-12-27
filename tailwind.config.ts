import type { Config } from "tailwindcss";

/** Couleur pilotée par une variable CSS (app/globals.css), compatible avec
 *  les modificateurs d'opacité de Tailwind (`bg-navy/80`). */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Palette 60 / 30 / 10 : à modifier dans :root (app/globals.css).
        navy: token("navy"),
        cloud: token("cloud"),
        lime: token("lime"),
      },
      fontFamily: {
        sans: ["var(--font-figtree)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-archivo)", "var(--font-figtree)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        wide: "1440px",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(.16,1,.3,1)",
        expo: "cubic-bezier(.7,0,.2,1)",
      },
      height: {
        nav: "var(--nav-h)",
      },
    },
  },
  plugins: [],
};
export default config;
