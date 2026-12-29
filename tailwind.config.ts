import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

/** Couleur pilotée par une variable CSS (app/globals.css), compatible avec
 *  les modificateurs d'opacité de Tailwind (`bg-encre/80`). */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Palette 60 / 30 / 10 : à modifier dans :root (app/globals.css).
        encre: token("encre"),
        papier: token("papier"),
        rouge: token("rouge"),
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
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
  plugins: [
    // Voyage : écran large, ou téléphone couché. Même condition que COTE dans Voyage.tsx.
    plugin(({ addVariant }) => addVariant("cote", "@media (min-width: 900px), (min-width: 600px) and (orientation: landscape)")),
  ],
};
export default config;
