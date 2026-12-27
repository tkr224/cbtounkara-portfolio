import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Les images Open Graph de app/ sont résolues à ce niveau : l'URL du site doit y être connue.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

/**
 * Le vrai layout racine (<html>, <body>) est app/[locale]/layout.tsx, qui
 * connaît la langue de la page. Celui-ci ne fait que transmettre.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
