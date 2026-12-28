"use client";

import { useEffect } from "react";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";

/**
 * Donne vie aux cartes de l'accueil, une seule à la fois : au survol avec une
 * souris, au milieu de l'écran sur un téléphone.
 */
export function Vie() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const cartes = [...document.querySelectorAll<HTMLElement>("#projets .carte")];
    const joue = (c: HTMLElement | null) => cartes.forEach((e) => e.classList.toggle("joue", e === c));
    const menage: (() => void)[] = [];

    if (hasFinePointer()) {
      cartes.forEach((c) => {
        const entre = () => joue(c);
        const sort = () => joue(null);
        c.addEventListener("pointerenter", entre);
        c.addEventListener("pointerleave", sort);
        c.addEventListener("focus", entre);
        c.addEventListener("blur", sort);
        menage.push(() => {
          c.removeEventListener("pointerenter", entre);
          c.removeEventListener("pointerleave", sort);
          c.removeEventListener("focus", entre);
          c.removeEventListener("blur", sort);
        });
      });
    } else {
      const milieu = new IntersectionObserver(
        (l) =>
          l.forEach((e) => {
            if (e.isIntersecting) joue(e.target as HTMLElement);
            else e.target.classList.remove("joue");
          }),
        { rootMargin: "-48% 0px -48% 0px" },
      );
      cartes.forEach((c) => milieu.observe(c));
      menage.push(() => milieu.disconnect());
    }
    return () => {
      menage.forEach((f) => f());
      joue(null);
    };
  }, [reduced]);

  return null;
}
