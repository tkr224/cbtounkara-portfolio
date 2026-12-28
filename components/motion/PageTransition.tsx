"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { isReducedMotion } from "@/lib/motion";
import { scrollToHash, scrollToTop } from "@/lib/scroll";

const COVER = 0.26; // s : le volet monte
const REVEAL = 0.3; // s : il libère la nouvelle page (total < 0,6 s)
const SAFETY = 4000; // ms : si la page ne vient pas, on relève le volet quand même

/** Lien interne vers une autre page, cliqué normalement (sans Ctrl, nouvel onglet…). */
function internalTarget(event: MouseEvent): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

  const anchor = event.target instanceof Element ? event.target.closest("a") : null;
  if (!anchor || !anchor.href || anchor.hasAttribute("download")) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.dataset.noTransition !== undefined) return null;

  const url = new URL(anchor.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname) return null; // ancre ou même page
  return url;
}

/**
 * Volet noir entre deux pages. Le clic est intercepté avant le
 * composant Link de Next (phase de capture) : le volet couvre l'écran, la
 * navigation part, puis le volet se lève sur la nouvelle page.
 * En mode réduit, la navigation reste directe.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const veilRef = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
  const safety = useRef(0);
  /** Ancre demandée par le lien cliqué (l'adresse n'est pas toujours à jour à temps). */
  const hash = useRef("");

  const reveal = () => {
    const veil = veilRef.current;
    if (!veil || !covering.current) return;
    covering.current = false;
    window.clearTimeout(safety.current);
    if (hash.current) {
      const target = hash.current;
      scrollToHash(target);
      // Lenis et Next recalculent la page juste après : on confirme la position.
      window.setTimeout(() => scrollToHash(target), 120);
    } else scrollToTop();
    gsap.to(veil, {
      yPercent: -100,
      duration: REVEAL,
      ease: "expo.inOut",
      onComplete: () => {
        gsap.set(veil, { yPercent: 100, visibility: "hidden" });
      },
    });
  };

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (isReducedMotion() || covering.current) return;
      const url = internalTarget(event);
      const veil = veilRef.current;
      if (!url || !veil) return;

      event.preventDefault();
      covering.current = true;
      hash.current = url.hash;
      gsap.killTweensOf(veil);
      gsap.fromTo(
        veil,
        { yPercent: 100, visibility: "visible" },
        {
          yPercent: 0,
          duration: COVER,
          ease: "expo.in",
          onComplete: () => {
            router.push(url.pathname + url.search + url.hash);
            safety.current = window.setTimeout(reveal, SAFETY);
          },
        },
      );
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // `reveal` ne lit que des refs : pas besoin de le suivre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Nouvelle page affichée : on lève le volet.
  useEffect(() => {
    reveal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div
      ref={veilRef}
      aria-hidden="true"
      className="page-veil pointer-events-none fixed inset-0 z-[110] bg-encre"
    >
      <span className="absolute inset-x-0 top-0 h-[3px] bg-rouge" />
    </div>
  );
}
