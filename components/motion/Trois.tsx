"use client";

import { useEffect, useRef } from "react";
import { isReducedMotion } from "@/lib/motion";

const saute = (e: Element | null | undefined, delay = 0) =>
  e?.animate(
    [
      { transform: "none", easing: "cubic-bezier(.2,.6,.4,1)" },
      { transform: "translate3d(0,-85%,0) scale(.94,1.08)", offset: 0.45, easing: "cubic-bezier(.6,0,.8,.5)" },
      { transform: "translate3d(0,0,0) scale(1.14,.86)", offset: 0.82 },
      { transform: "none" },
    ],
    { duration: 560, delay },
  );

/** Les trois points du logo. Ils regardent la souris, clignent et sautent quand on les touche. */
export function Trois({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const points = [...root.querySelectorAll<HTMLElement>("[data-p]")];
    const yeux = [...root.querySelectorAll<HTMLElement>(".trois-oeil")];
    let vu = false;
    let cadre = 0;
    let x = 0;
    let y = 0;
    const regarde = () => {
      cadre = 0;
      if (!vu) return;
      points.forEach((e, i) => {
        const r = e.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.min(1, d / 160) * r.width * 0.24;
        yeux[i].style.transform = `translate3d(${(dx / d) * f}px,${(dy / d) * f}px,0)`;
      });
    };
    const suit = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (vu && !cadre && !isReducedMotion()) cadre = requestAnimationFrame(regarde);
    };
    const touche = (e: Event) => {
      if (!isReducedMotion()) saute((e.currentTarget as HTMLElement).firstElementChild);
    };
    const observe = new IntersectionObserver(([e]) => {
      vu = e.isIntersecting;
      root.classList.toggle("vivants", vu);
      if (vu && !isReducedMotion() && !root.querySelector("i")?.getAnimations().length) points.forEach((p, i) => saute(p.firstElementChild, 250 + i * 110));
    });
    observe.observe(root);
    window.addEventListener("pointermove", suit, { passive: true });
    window.addEventListener("pointerdown", suit, { passive: true });
    points.forEach((p) => {
      p.addEventListener("pointerenter", touche);
      p.addEventListener("pointerdown", touche);
    });
    return () => {
      observe.disconnect();
      cancelAnimationFrame(cadre);
      window.removeEventListener("pointermove", suit);
      window.removeEventListener("pointerdown", suit);
      points.forEach((p) => {
        p.removeEventListener("pointerenter", touche);
        p.removeEventListener("pointerdown", touche);
      });
    };
  }, []);

  return (
    <span ref={ref} data-trois-points aria-hidden="true" className={`trois ${className}`}>
      {[0, 1, 2].map((i) => (
        <span key={i} data-p>
          <i>
            <b className="trois-oeil" />
          </i>
        </span>
      ))}
    </span>
  );
}
