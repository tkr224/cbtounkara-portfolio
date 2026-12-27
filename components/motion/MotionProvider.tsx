"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { hasFinePointer, hasMotionPreference, setReducedMotion, useReducedMotion } from "@/lib/motion";
import { setLenis } from "@/lib/scroll";

/**
 * Orchestration du mouvement à l'échelle du site :
 * - suit le réglage « réduire les animations » de l'appareil tant que le
 *   visiteur n'a pas fait son propre choix ;
 * - active le défilement fluide (Lenis) synchronisé avec GSAP, à la souris
 *   seulement et hors mode réduit.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (!hasMotionPreference()) setReducedMotion(query.matches, { persist: false });
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    // Sur écran tactile, le défilement natif est déjà fluide : pas de Lenis
    // (moins de travail pour les téléphones).
    if (reduced || !hasFinePointer()) return;

    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -80 } });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <>{children}</>;
}
