import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Point d'entrée unique de GSAP : les plugins sont enregistrés une seule fois.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

let refreshTimer = 0;

/**
 * Recalcule les déclencheurs au défilement, une seule fois même si plusieurs
 * composants le demandent en même temps (le recalcul coûte cher).
 */
export function refreshScrollTriggers(delay = 200) {
  if (typeof window === "undefined") return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), delay);
}
