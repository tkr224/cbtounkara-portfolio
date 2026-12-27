"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef } from "react";
import { BRAND_LETTERS, brandClass, brandStyle } from "@/components/layout/BrandName";
import { gsap } from "@/lib/gsap";
import { INTRO_DONE_EVENT, isReducedMotion } from "@/lib/motion";
import { lockScroll } from "@/lib/scroll";

/** Position de départ « éparpillée » de chaque lettre, stable d'un rendu à l'autre. */
function scatter(i: number) {
  const rand = (seed: number) => {
    const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    "--x": `${((rand(1) - 0.5) * 1.6).toFixed(2)}em`,
    "--y": `${((rand(2) - 0.5) * 1.8).toFixed(2)}em`,
    "--r": `${((rand(3) - 0.5) * 50).toFixed(1)}deg`,
  };
}

/** Instants clés (ms depuis le début du chargement). */
const MOVE_AT = 800; // le nom part vers le logo
const MOVE_DURATION = 0.7; // s → fin vers 1,5 s
const LATE_JS = 1250; // au-delà, le JS est trop tard : le CSS termine seul
const CSS_END_FULL = 2450;
const CSS_END_REDUCED = 520;

/**
 * Intro de la première page vue de la visite.
 * Les lettres se construisent en CSS dès le premier affichage, puis GSAP fait
 * glisser le nom jusqu'au logo du menu pendant que le fond se lève.
 */
export function Intro() {
  const t = useTranslations("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const stopRef = useRef<() => void>(() => {});
  const doneRef = useRef(false);

  const finish = useCallback((skipped: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    stopRef.current();
    lockScroll(false);
    const html = document.documentElement;
    html.classList.add("intro-done");
    if (skipped) html.classList.add("intro-skip");
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    // On garde `intro` le temps que l'entrée du hero se termine.
    window.setTimeout(() => html.classList.remove("intro", "intro-skip"), 3000);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro") || html.classList.contains("intro-done")) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish(true);
    window.addEventListener("keydown", onKey);

    const elapsed = performance.now();

    // Mode réduit, ou JS arrivé trop tard : l'animation CSS se termine seule.
    if (isReducedMotion() || elapsed > LATE_JS) {
      const end = isReducedMotion() ? CSS_END_REDUCED : CSS_END_FULL;
      const timer = window.setTimeout(() => finish(false), Math.max(0, end - elapsed));
      stopRef.current = () => window.clearTimeout(timer);
      return () => {
        window.removeEventListener("keydown", onKey);
        stopRef.current();
      };
    }

    const root = rootRef.current!;
    const bg = bgRef.current!;
    const name = nameRef.current!;
    root.classList.add("is-driven");
    lockScroll(true);

    let timeline: gsap.core.Timeline | null = null;

    const move = () => {
      const from = name.getBoundingClientRect();
      const logoEl = document.querySelector<HTMLElement>("[data-logo]");
      const logo = logoEl?.getBoundingClientRect();

      timeline = gsap.timeline({ onComplete: () => finish(false) });
      if (logoEl && logo && logo.width > 0) {
        // Rapport des tailles de police (plus fiable que les largeurs : les
        // lettres de l'intro sont des blocs séparés, sans crénage).
        const scale = parseFloat(getComputedStyle(logoEl).fontSize) / parseFloat(getComputedStyle(name).fontSize);
        timeline.to(name, {
          x: logo.left - from.left,
          y: logo.top - from.top,
          scale,
          duration: MOVE_DURATION,
          ease: "expo.inOut",
        });
      } else {
        timeline.to(name, { opacity: 0, duration: 0.3 });
      }
      timeline.to(bg, { yPercent: -100, duration: MOVE_DURATION, ease: "expo.inOut" }, 0.03);
      timeline.to(skipRef.current, { opacity: 0, duration: 0.2 }, 0);
    };

    const delayed = gsap.delayedCall(Math.max(0, MOVE_AT - elapsed) / 1000, move);
    stopRef.current = () => {
      delayed.kill();
      timeline?.kill();
    };

    return () => {
      window.removeEventListener("keydown", onKey);
      stopRef.current();
    };
  }, [finish]);

  const skip = () => {
    stopRef.current();
    const root = rootRef.current;
    if (!root || isReducedMotion()) return finish(true);
    gsap.to(root, { opacity: 0, duration: 0.2, onComplete: () => finish(true) });
  };

  return (
    <div ref={rootRef} className="intro-overlay theme-dark fixed inset-0 z-[100] items-center justify-center overflow-hidden px-5">
      <div ref={bgRef} className="intro-bg absolute inset-0 bg-navy" />
      <p
        ref={nameRef}
        aria-hidden="true"
        className={`intro-name relative text-cloud ${brandClass}`}
        style={brandStyle}
      >
        {BRAND_LETTERS.split("").map((letter, i) =>
          letter === " " ? (
            <span key={i} className="inline-block">
              &nbsp;
            </span>
          ) : (
            <span key={i} className="intro-letter" style={{ "--i": i, ...scatter(i) } as React.CSSProperties}>
              {letter}
            </span>
          ),
        )}
        <span className="reg intro-letter" style={{ "--i": BRAND_LETTERS.length, ...scatter(BRAND_LETTERS.length) } as React.CSSProperties}>
          ®
        </span>
      </p>
      <button
        ref={skipRef}
        type="button"
        onClick={skip}
        aria-label={t("skipLabel")}
        className="eyebrow absolute bottom-6 right-5 flex min-h-[44px] items-center gap-2 px-3 text-cloud/70 transition-colors hover:text-lime sm:bottom-8 sm:right-8"
      >
        {t("skip")} <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
