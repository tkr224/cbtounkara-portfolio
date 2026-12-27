"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, refreshScrollTriggers } from "@/lib/gsap";
import { hasFinePointer, isReducedMotion, onIdle, useReducedMotion, whenIntroDone } from "@/lib/motion";
import type { Sculpture } from "@/lib/three/sculpture";

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/** Appareil trop modeste pour la 3D : on garde la version statique. */
function isLowEnd(): boolean {
  const nav = navigator as NavigatorHints;
  return (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData === true;
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Conteneur de la sculpture 3D. Une forme statique en CSS s'affiche tout de
 * suite ; Three.js n'est chargé qu'après l'intro, au premier geste du visiteur,
 * puis la 3D remplace la forme en fondu.
 */
export function HeroSculpture({ label, className = "" }: { label: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sculptureRef = useRef<Sculpture | null>(null);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (isLowEnd() || !supportsWebGL()) return;

    let cancelled = false;
    const cleanups: (() => void)[] = [];

    const load = async () => {
      const { createSculpture } = await import("@/lib/three/sculpture");
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (cancelled || !canvas || !wrap) return;

      const mobile = window.matchMedia("(max-width: 767px)").matches;
      let sculpture: Sculpture;
      try {
        sculpture = createSculpture(canvas, {
          detail: mobile ? 18 : 40,
          dpr: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75),
          antialias: !mobile,
          calm: isReducedMotion(),
        });
      } catch {
        return; // la forme statique reste en place
      }
      sculptureRef.current = sculpture;
      cleanups.push(() => sculpture.dispose());

      // Rendu seulement quand la sculpture est visible et l'onglet actif.
      let visible = true;
      const sync = () => (visible && !document.hidden ? sculpture.start() : sculpture.stop());
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      io.observe(wrap);
      document.addEventListener("visibilitychange", sync);
      cleanups.push(() => {
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
      });

      canvas.addEventListener("webglcontextlost", () => {
        sculpture.stop();
        setReady(false);
      });

      // Suivi de la souris (ordinateur uniquement).
      if (hasFinePointer() && !mobile) {
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          sculpture.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", onMove));
      }

      sync();
      requestAnimationFrame(() => setReady(true));
    };

    // Three.js n'est téléchargé qu'au premier geste du visiteur (souris,
    // toucher, défilement, clavier), après l'intro : la page s'affiche et
    // devient utilisable sans attendre la 3D, et rien n'est chargé pour
    // quelqu'un qui ne fait que passer. La forme statique tient la place.
    const GESTURES = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    let armed = false;
    const onGesture = () => {
      disarm();
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => void load(), { timeout: 600 });
      } else {
        window.setTimeout(() => void load(), 100);
      }
    };
    const disarm = () => {
      if (!armed) return;
      armed = false;
      GESTURES.forEach((type) => window.removeEventListener(type, onGesture));
    };
    const stopWaiting = whenIntroDone(() => {
      armed = true;
      GESTURES.forEach((type) => window.addEventListener(type, onGesture, { passive: true, once: true }));
    });

    return () => {
      cancelled = true;
      stopWaiting();
      disarm();
      cleanups.forEach((fn) => fn());
      sculptureRef.current = null;
    };
  }, []);

  useEffect(() => {
    sculptureRef.current?.setCalm(reduced);
  }, [reduced]);

  // En quittant le hero, la sculpture remonte et rétrécit (désactivé en mode réduit).
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || reduced) return;
    let tween: gsap.core.Tween | null = null;
    const cancel = onIdle(() => {
      tween = gsap.to(wrap, {
        yPercent: -14,
        scale: 0.86,
        ease: "none",
        scrollTrigger: { trigger: wrap.closest("section"), start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => {
      cancel();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      gsap.set(wrap, { clearProps: "transform" });
      refreshScrollTriggers();
    };
  }, [reduced]);

  return (
    // Le conteneur externe porte la position (classes Tailwind), l'interne le
    // mouvement GSAP : les deux transformations ne se marchent pas dessus.
    <div role="img" aria-label={label} className={`pointer-events-none ${className}`}>
      <div ref={wrapRef} className={`sculpture absolute inset-0 ${ready ? "is-ready" : ""}`}>
        <div aria-hidden="true" className="sculpture-fallback absolute inset-[12%]" />
        <canvas ref={canvasRef} aria-hidden="true" className="sculpture-canvas absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
