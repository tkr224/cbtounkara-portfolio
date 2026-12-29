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

/** Va directement à un élément de la page (`#accueil`). */
export function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return scrollToTop();
  // `scroll-margin-top` laisse la place du menu, quand la cible en a un.
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(el).scrollMarginTop || "0"));
  if (current) {
    current.resize(); // la page vient peut-être de changer de hauteur
    current.scrollTo(top, { immediate: true, force: true });
  } else window.scrollTo({ top, left: 0, behavior: "instant" });
}
