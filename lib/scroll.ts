import type Lenis from "lenis";

/** Instance Lenis active (null en mode réduit ou avant le montage). */
let current: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  current = lenis;
}

export function getLenis(): Lenis | null {
  return current;
}

/** Remonte instantanément en haut de page (changement de page). */
export function scrollToTop() {
  if (current) current.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/** Bloque / libère le défilement (menu mobile ouvert, intro…). */
export function lockScroll(locked: boolean) {
  if (current) {
    if (locked) current.stop();
    else current.start();
  }
  document.documentElement.classList.toggle("scroll-locked", locked);
}
