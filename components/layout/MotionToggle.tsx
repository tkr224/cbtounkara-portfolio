"use client";

import { useTranslations } from "next-intl";
import { setReducedMotion, useReducedMotion } from "@/lib/motion";

type Props = {
  /** `compact` : pictogramme seul (menu ordinateur), libellé lu par les lecteurs d'écran. */
  variant?: "full" | "compact";
  className?: string;
  /** Couleur du fond sur lequel il est posé. */
  tone?: "dark" | "light";
};

/** Interrupteur « Réduire les animations », mémorisé dans le navigateur. */
export function MotionToggle({ variant = "full", className = "", tone = "dark" }: Props) {
  const dark = tone === "dark";
  const t = useTranslations("motion");
  const reduced = useReducedMotion();

  const track = (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-[18px] w-8 shrink-0 items-center border transition-colors duration-300 ${
        reduced ? (dark ? "border-rouge bg-rouge" : "border-encre bg-encre") : dark ? "border-papier/40" : "border-encre/40"
      }`}
    >
      <span
        className={`absolute h-[10px] w-[10px] transition-[transform,background-color] duration-300 ease-out ${
          reduced ? `translate-x-[17px] ${dark ? "bg-encre" : "bg-rouge"}` : `translate-x-[3px] ${dark ? "bg-papier" : "bg-encre"}`
        }`}
      />
    </span>
  );

  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      aria-label={variant === "compact" ? t("label") : undefined}
      title={variant === "compact" ? t("label") : undefined}
      onClick={() => setReducedMotion(!reduced)}
      className={`group inline-flex min-h-[44px] items-center gap-3 transition-colors ${dark ? "text-papier/80 hover:text-papier" : "text-encre/80 hover:text-encre"} ${className}`}
    >
      {variant === "full" && <span className="eyebrow">{t("label")}</span>}
      {variant === "compact" && <span className="eyebrow hidden 2xl:inline">{t("short")}</span>}
      {track}
    </button>
  );
}
