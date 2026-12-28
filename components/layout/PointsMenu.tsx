"use client";

import { useEffect, useRef } from "react";
import { isReducedMotion } from "@/lib/motion";

/** Trois petits points sous la page en cours. Ils sautent d'un lien à l'autre. */
export function PointsMenu({ page }: { page: string }) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const root = ref.current;
    const liste = root?.parentElement;
    if (!root || !liste) return;
    const points = [...root.children] as HTMLElement[];
    let ici: number | null = null;
    const va = (lien: Element | null) => {
      if (!lien) {
        ici = null;
        root.style.opacity = "0";
        return;
      }
      const a = lien.getBoundingClientRect();
      const x = a.left + a.width / 2 - liste.getBoundingClientRect().left;
      if (ici !== null && Math.abs(x - ici) < 1) return;
      const calme = ici === null || isReducedMotion();
      points.forEach((p, i) => {
        // Le point de tête part en premier, les autres suivent.
        const rang = ici !== null && x > ici ? 2 - i : i;
        p.style.transition = calme ? "none" : `transform .42s cubic-bezier(.5,0,.2,1) ${rang * 55}ms`;
        p.style.transform = `translate3d(${x + (i - 1) * 9 - 2.5}px,0,0)`;
        if (!calme) p.firstElementChild?.animate([{ transform: "none" }, { transform: "translate3d(0,-13px,0)", easing: "ease-in" }, { transform: "none" }], { duration: 420, delay: rang * 55, easing: "ease-out" });
      });
      root.style.opacity = "1";
      ici = x;
    };
    const actif = () => va(liste.querySelector("a[aria-current]"));
    const survol = (e: Event) => {
      const a = (e.target as Element).closest("a");
      if (a) va(a);
    };
    actif();
    const observe = new ResizeObserver(() => {
      ici = null;
      actif();
    });
    observe.observe(liste);
    liste.addEventListener("pointerover", survol);
    liste.addEventListener("focusin", survol);
    liste.addEventListener("pointerleave", actif);
    liste.addEventListener("focusout", actif);
    return () => {
      observe.disconnect();
      liste.removeEventListener("pointerover", survol);
      liste.removeEventListener("focusin", survol);
      liste.removeEventListener("pointerleave", actif);
      liste.removeEventListener("focusout", actif);
    };
  }, [page]);

  return (
    <li ref={ref} aria-hidden="true" role="presentation" className="pointer-events-none absolute bottom-[5px] left-0 opacity-0 transition-opacity duration-300">
      {[0, 1, 2].map((i) => (
        <span key={i} className="absolute left-0 top-0 block">
          <i className="block h-[5px] w-[5px] rounded-full bg-rouge" />
        </span>
      ))}
    </li>
  );
}
