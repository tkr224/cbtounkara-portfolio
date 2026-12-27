"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onIdle, useReducedMotion } from "@/lib/motion";

/**
 * Établi du Creative Lab. Sur ordinateur (animations complètes), la section
 * se fige et les spécimens défilent à l'horizontale au rythme de la page.
 * Sur mobile : glissement horizontal natif. En mode réduit : simple grille.
 */
export function LabTrack({ children, label }: { children: React.ReactNode; label: string }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track || reduced) return;

    // Créé quand le navigateur est libre : rien ne bloque l'affichage de la page.
    const mm = gsap.matchMedia();
    const cancel = onIdle(() => mm.add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", () => {
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "center center",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    }));
    return () => {
      cancel();
      mm.revert();
    };
  }, [reduced]);

  return (
    <div ref={pinRef} className="lab-pin">
      <ul ref={trackRef} aria-label={label} tabIndex={0} className="lab-track">
        {children}
      </ul>
    </div>
  );
}
