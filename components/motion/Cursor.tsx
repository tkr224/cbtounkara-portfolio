"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";

type State = "default" | "link" | "view" | "hidden";

const INTERACTIVE = "a, button, [role='button'], label, summary, [data-cursor]";
const TEXT_FIELDS = "input, textarea, select, [contenteditable='true'], iframe";

/**
 * Curseur personnalisé, uniquement à la souris : un petit point lime qui
 * s'agrandit sur les liens. Un élément `data-cursor="view"` affiche un mot
 * (`data-cursor-label`), par exemple « Voir » sur les cartes de projet.
 * Sur les champs de formulaire, le curseur natif reprend la main.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(hasFinePointer());
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const label = labelRef.current;
    if (!enabled || !root || !label) return;

    const html = document.documentElement;
    html.classList.add("has-cursor");

    // Suivi légèrement amorti ; instantané en mode réduit.
    const duration = reduced ? 0 : 0.18;
    const xTo = gsap.quickTo(root, "x", { duration, ease: "power3.out" });
    const yTo = gsap.quickTo(root, "y", { duration, ease: "power3.out" });

    let state: State = "hidden";
    const setState = (next: State) => {
      if (next === state) return;
      state = next;
      root.dataset.state = next;
    };

    let placed = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!placed) {
        gsap.set(root, { x: e.clientX, y: e.clientY });
        placed = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target instanceof Element ? e.target : null;
      if (!target || target.closest(TEXT_FIELDS)) return setState("hidden");

      const view = target.closest<HTMLElement>("[data-cursor='view']");
      if (view) {
        label.textContent = view.dataset.cursorLabel ?? "";
        return setState("view");
      }
      setState(target.closest(INTERACTIVE) ? "link" : "default");
    };

    const onLeave = () => setState("hidden");

    window.addEventListener("pointermove", onMove, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      html.removeEventListener("pointerleave", onLeave);
      html.classList.remove("has-cursor");
    };
  }, [enabled, reduced]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} aria-hidden="true" data-state="hidden" className="cursor pointer-events-none fixed left-0 top-0 z-[120]">
      <div className="cursor-dot grid place-items-center">
        <span
          ref={labelRef}
          className="cursor-label font-display text-[12px] font-bold uppercase tracking-[0.12em] text-navy"
          style={{ fontStretch: "112%" }}
        />
      </div>
    </div>
  );
}
