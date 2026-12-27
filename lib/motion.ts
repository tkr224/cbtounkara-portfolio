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

export const INTRO_DONE_EVENT = "ct:intro-done";

/** Exécute `callback` une fois l'intro terminée (tout de suite s'il n'y en a pas). */
export function whenIntroDone(callback: () => void): () => void {
  const html = document.documentElement;
  if (!html.classList.contains("intro") || html.classList.contains("intro-done")) {
    callback();
    return () => {};
  }
  window.addEventListener(INTRO_DONE_EVENT, callback, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, callback);
}

/**
 * Exécute `callback` quand le navigateur est libre (au plus tard après
 * `timeout` ms) : pour les effets secondaires qui ne doivent pas ralentir
 * l'affichage de la page. Renvoie une fonction d'annulation.
 */
export function onIdle(callback: () => void, timeout = 2000): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 200);
  return () => window.clearTimeout(id);
}
