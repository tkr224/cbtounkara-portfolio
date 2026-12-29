/**
 * Mode « Animations réduites ».
 *
 * L'état vit sur <html data-motion="full|reduced">, posé avant le premier
 * affichage par BOOT_SCRIPT (lib/boot.ts) : le CSS s'y adapte sans attendre
 * React, et les composants s'y abonnent avec useReducedMotion().
 */

import { useSyncExternalStore } from "react";
import { MOTION_KEY } from "@/lib/boot";

const listeners = new Set<() => void>();

export function isReducedMotion(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.motion === "reduced";
}

/** Le visiteur a-t-il déjà choisi lui-même (sinon on suit l'appareil) ? */
export function hasMotionPreference(): boolean {
  try {
    return localStorage.getItem(MOTION_KEY) !== null;
  } catch {
    return false;
  }
}

export function setReducedMotion(reduced: boolean, { persist = true } = {}) {
  document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  if (persist) {
    try {
      localStorage.setItem(MOTION_KEY, reduced ? "reduced" : "full");
    } catch {}
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** `true` en mode réduit. Vaut `false` au rendu serveur. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, isReducedMotion, () => false);
}

/** Souris ou trackpad (pas un écran tactile). */
export function hasFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/** Ordinateur ou grande tablette couchée : même condition que la variante `cote:` (tailwind.config.ts). */
export const GRAND_ECRAN = "(min-width: 900px) and (min-height: 500px)";

/** Suit la taille de l'écran. Vaut `false` au rendu serveur. */
export function useGrandEcran(): boolean {
  return useSyncExternalStore(
    (dit) => {
      const m = window.matchMedia(GRAND_ECRAN);
      m.addEventListener("change", dit);
      return () => m.removeEventListener("change", dit);
    },
    () => window.matchMedia(GRAND_ECRAN).matches,
    () => false,
  );
}
