"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, useReducedMotion, whenIntroDone } from "@/lib/motion";

const LINES = ["CELSO", "TOUNKARA"] as const;
const RADIUS = 220; // px : portée de l'effet autour du curseur

/**
 * Le nom du hero, lettre par lettre : deux lignes sur mobile, une seule ligne
 * bord à bord sur grand écran. L'entrée est en CSS (.hero-letter) ;
 * ensuite, à la souris, les lettres proches du curseur se soulèvent et
 * s'étirent légèrement. Rien de tout ça sur écran tactile ou en mode réduit.
 */
export function HeroName({ srText }: { srText: string }) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !hasFinePointer()) return;

    const letters = Array.from(root.querySelectorAll<HTMLElement>(".hero-letter-inner"));
    const setters = letters.map((el) => ({
      y: gsap.quickTo(el, "yPercent", { duration: 0.6, ease: "power3.out" }),
      s: gsap.quickTo(el, "scaleY", { duration: 0.6, ease: "power3.out" }),
    }));
    let centers: { x: number; y: number }[] = [];
    const measure = () => {
      centers = letters.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!centers.length) measure();
      centers.forEach((c, i) => {
        const force = Math.max(0, 1 - Math.hypot(e.clientX - c.x, e.clientY - c.y) / RADIUS);
        const eased = force * force;
        setters[i].y(-eased * 9);
        setters[i].s(1 + eased * 0.12);
      });
    };
    const reset = () => setters.forEach((s) => (s.y(0), s.s(1)));
    const invalidate = () => (centers = []);

    let active = false;
    const stopWaiting = whenIntroDone(() => {
      active = true;
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", reset);
      window.addEventListener("resize", invalidate);
      window.addEventListener("scroll", invalidate, { passive: true });
    });

    return () => {
      stopWaiting();
      if (active) {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", reset);
        window.removeEventListener("resize", invalidate);
        window.removeEventListener("scroll", invalidate);
      }
      gsap.set(letters, { clearProps: "transform" });
    };
  }, [reduced]);

  let i = 0;
  return (
    <h1
      ref={rootRef}
      className="font-display font-extrabold uppercase leading-[0.84] tracking-[-0.04em] [font-size:clamp(3rem,13.5vw,7rem)] [font-stretch:100%] md:[font-size:14vw] lg:whitespace-nowrap lg:[font-size:min(9.4vw,138px)] lg:[font-stretch:100%]"
    >
      <span className="sr-only">{srText}</span>
      {LINES.map((line, l) => (
        <span key={line} aria-hidden="true" className={`block whitespace-nowrap lg:inline ${l === 1 ? "pl-[0.35em] lg:pl-[0.25em]" : ""}`}>
          {line.split("").map((letter) => {
            const index = i++;
            return (
              <span key={index} className="hero-letter" style={{ "--i": index } as React.CSSProperties}>
                <span className="hero-letter-inner origin-bottom">{letter}</span>
              </span>
            );
          })}
          {l === 1 && (
            <span className="hero-letter reg text-lime" style={{ "--i": i } as React.CSSProperties}>
              ®
            </span>
          )}
        </span>
      ))}
    </h1>
  );
}
