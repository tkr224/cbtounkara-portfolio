"use client";

import { useEffect, useRef, useState } from "react";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";

/** Des formes sans nom : on en voit un bout, jamais assez pour deviner. */
const FORMES = [
  <>
    <path d="M120 520A300 300 0 0 1 720 520H560A140 140 0 0 0 280 520Z" fill="#fff" />
    <circle cx="420" cy="180" r="92" fill="#080808" />
    <path d="M820 40H1010V230H1200V420H1010V230H820Z" fill="#080808" />
    <path d="M760 560L980 330L1200 560Z" fill="#fff" />
    <path d="M40 60H260M40 120H200M40 180H240" stroke="#080808" strokeWidth="30" strokeLinecap="round" />
  </>,
  <>
    <path d="M100 100C260 0 320 260 480 160S740 60 800 240 980 480 1160 380" fill="none" stroke="#fff" strokeWidth="70" strokeLinecap="round" />
    <rect x="140" y="330" width="230" height="230" rx="56" fill="#080808" />
    <circle cx="640" cy="470" r="120" fill="#fff" />
    <circle cx="640" cy="470" r="52" fill="#080808" />
    <path d="M920 60V200M990 60V280M1060 60V160M1130 60V240" stroke="#080808" strokeWidth="36" strokeLinecap="round" />
  </>,
  <>
    <circle cx="230" cy="250" r="190" fill="#080808" />
    <path d="M230 60A190 190 0 0 1 230 440Z" fill="#fff" />
    <path d="M520 520L700 120L880 520" fill="none" stroke="#080808" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M960 100H1180M960 200H1180M960 300H1180M960 400H1180" stroke="#fff" strokeWidth="44" strokeLinecap="round" />
    <rect x="420" y="40" width="110" height="110" rx="26" fill="#fff" />
  </>,
];

export function Bientot({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const lampe = useRef<HTMLDivElement>(null);
  const eclats = useRef<HTMLDivElement>(null);
  const [forme, setForme] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    const l = lampe.current;
    if (!root || !l) return;
    const fin = hasFinePointer();
    const max = () => (root.clientWidth < 700 ? 92 : 150);
    let [x, y, r] = [0.78, 0.42, 0];
    let but: [number, number] | null = null;
    let eteinte = 0;
    let lache = 0;
    let cadre = 0;
    let vu = false;

    if (reduced) {
      l.style.clipPath = "circle(92px at 78% 42%)";
      return;
    }

    const boucle = (t: number) => {
      cadre = vu ? requestAnimationFrame(boucle) : 0;
      const seule = !but || (!fin && t > lache);
      // Sans personne, le point se promène doucement. Il s'arrête hors de l'écran.
      const vers = seule ? [0.74 + Math.sin(t / 2300) * 0.14, 0.4 + Math.sin(t / 1700) * 0.2] : but!;
      const R = t < eteinte ? 0 : seule ? 20 + 5 * Math.sin(t / 420) : max();
      x += (vers[0] - x) * (seule ? 0.03 : 0.2);
      y += (vers[1] - y) * (seule ? 0.03 : 0.2);
      r += (R - r) * (R ? 0.13 : 0.4);
      l.style.clipPath = `circle(${r.toFixed(1)}px at ${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%)`;
    };
    const suit = (e: PointerEvent) => {
      const b = root.getBoundingClientRect();
      but = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
      lache = performance.now() + 2200;
    };
    const part = () => {
      if (fin) but = null;
    };
    const clic = (e: MouseEvent) => {
      const zone = eclats.current;
      if (!zone || performance.now() < eteinte) return;
      eteinte = performance.now() + 950;
      const b = root.getBoundingClientRect();
      const grand = Math.hypot(b.width, b.height);
      // Les points partent dans tous les sens et cachent la forme.
      for (let i = 0; i < 42; i++) {
        const p = document.createElement("i");
        const d = 14 + Math.random() * 44;
        const a = (i / 42) * Math.PI * 2 + Math.random() * 0.4;
        const f = (0.12 + Math.random() * 0.5) * grand;
        p.style.cssText = `position:absolute;left:${e.clientX - b.left - d / 2}px;top:${e.clientY - b.top - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:rgb(var(--${i % 7 ? "papier" : "rouge"}))`;
        zone.append(p);
        p.animate(
          [
            { transform: "scale(.2)" },
            { transform: `translate3d(${Math.cos(a) * f * 0.8}px,${Math.sin(a) * f * 0.8}px,0) scale(1)`, offset: 0.45, easing: "ease-in" },
            { transform: `translate3d(${Math.cos(a) * f}px,${Math.sin(a) * f + b.height * 0.9}px,0) scale(.9)` },
          ],
          { duration: 1100 + Math.random() * 400, easing: "cubic-bezier(.1,.8,.3,1)" },
        ).finished.then(
          () => p.remove(),
          () => p.remove(),
        );
      }
      window.setTimeout(() => setForme((n) => (n + 1) % FORMES.length), 450);
    };
    const observe = new IntersectionObserver(([e]) => {
      vu = e.isIntersecting;
      if (vu && !cadre) cadre = requestAnimationFrame(boucle);
    });
    observe.observe(root);
    root.addEventListener("pointermove", suit);
    root.addEventListener("pointerdown", suit);
    root.addEventListener("pointerleave", part);
    root.addEventListener("click", clic);
    return () => {
      observe.disconnect();
      cancelAnimationFrame(cadre);
      root.removeEventListener("pointermove", suit);
      root.removeEventListener("pointerdown", suit);
      root.removeEventListener("pointerleave", part);
      root.removeEventListener("click", clic);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="relative h-[440px] cursor-crosshair select-none overflow-hidden rounded-[26px] bg-encre text-papier [touch-action:pan-y] md:h-[clamp(440px,42vw,600px)]">
      <div ref={lampe} aria-hidden="true" className="absolute inset-0 bg-rouge" style={{ clipPath: "circle(20px at 78% 42%)" }}>
        <svg viewBox="0 0 1240 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {FORMES[forme]}
        </svg>
      </div>
      <div ref={eclats} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-7 bottom-8 md:inset-x-12 md:bottom-11">{children}</div>
    </div>
  );
}
