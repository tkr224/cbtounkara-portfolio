"use client";

import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, onIdle, useReducedMotion } from "@/lib/motion";
import type { Film } from "@/data/projects";
import { LiveShot } from "./LiveShot";
import { PlaceholderLabel, ProjectPlaceholder } from "./ProjectPlaceholder";

export type TileData = {
  slug: string;
  name: string;
  domain: string;
  summary: string;
  cover: string | null;
  film?: Film;
  portrait?: Film & { cover: string };
  /** Autre capture, pour les petits cadres. */
  detail?: string | null;
  stack: string[];
  kindLabel: string;
  isDemo: boolean;
};

type Props = {
  project: TileData;
  index: number;
  /** Format de l'image (classe Tailwind aspect-*). */
  aspect?: string;
  sizes: string;
  labels: { view: string; open: string; placeholder: string; stack: string };
  priority?: boolean;
  /** Carte plus petite (grille de trois colonnes). */
  compact?: boolean;
};

const MAX_TILT = 5; // degrés

/**
 * Carte de projet : léger tilt à la souris, zoom de l'image et titre révélé
 * au survol, parallaxe douce au défilement. Sur tactile : carte simple.
 */
export function ProjectTile({ project, index, aspect = "aspect-[4/3]", sizes, labels, priority, compact }: Props) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Tilt (souris seulement).
  useEffect(() => {
    const media = mediaRef.current;
    if (!media || reduced || !hasFinePointer()) return;
    const rx = gsap.quickTo(media, "--rx", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(media, "--ry", { duration: 0.5, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const r = media.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * MAX_TILT);
      ry(x * MAX_TILT);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    media.addEventListener("pointermove", onMove);
    media.addEventListener("pointerleave", onLeave);
    return () => {
      media.removeEventListener("pointermove", onMove);
      media.removeEventListener("pointerleave", onLeave);
      gsap.set(media, { clearProps: "--rx,--ry" });
    };
  }, [reduced]);

  // Parallaxe de l'image dans son cadre.
  useEffect(() => {
    const inner = parallaxRef.current;
    if (!inner || reduced) return;
    // Créée quand le navigateur est libre : pas de calculs pendant le chargement.
    let tween: gsap.core.Tween | null = null;
    const cancel = onIdle(() => {
      tween = gsap.fromTo(
        inner,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: inner.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => {
      cancel();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      gsap.set(inner, { clearProps: "transform" });
    };
  }, [reduced]);

  const n = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/realisations/${project.slug}`}
      data-cursor="view"
      data-cursor-label={labels.view}
      className="tile group block focus-visible:outline-offset-8"
    >
      <div ref={mediaRef} className={`tile-media relative ${aspect} overflow-hidden bg-navy`}>
        <div ref={parallaxRef} className="absolute inset-[-6%_0]">
          <div className="tile-img absolute inset-0">
            {project.cover ? (
              <LiveShot cover={project.cover} film={project.film} sizes={sizes} priority={priority} />
            ) : (
              <ProjectPlaceholder name={project.name} />
            )}
          </div>
        </div>

        {!project.cover && <PlaceholderLabel label={labels.placeholder} />}

        {/* Bandeau révélé au survol. */}
        <div aria-hidden="true" className="tile-reveal absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-navy px-5 py-4 text-cloud">
          <span className="font-display text-[15px] font-bold uppercase tracking-[0.06em]">{labels.open}</span>
          <span className="flex h-9 w-9 items-center justify-center bg-lime text-navy">→</span>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-4 border-t border-navy/15 pt-5">
        <span className="font-display text-[13px] font-bold text-navy/65">{n}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className={`font-display ${compact ? "text-[clamp(1.5rem,2.2vw,2rem)]" : "text-[clamp(1.75rem,3.2vw,2.75rem)]"} font-extrabold uppercase leading-[0.95] tracking-[-0.03em]`} style={{ fontStretch: "90%" }}>
              {project.name}
            </h3>
            {/* Les démos portent un badge plein, bien visible. */}
            <span className={`eyebrow shrink-0 ${project.isDemo ? "bg-navy px-2 py-1.5 text-cloud" : "text-navy/65"}`}>{project.kindLabel}</span>
          </div>
          <p className="mt-2 text-[15px] font-semibold text-navy/70">{project.domain}</p>
          <p className={`mt-3 max-w-[52ch] leading-relaxed text-navy/80 ${compact ? "text-[15px]" : "text-[16px]"}`}>{project.summary}</p>
          {project.stack.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={labels.stack}>
              {project.stack.slice(0, 5).map((tech) => (
                <li key={tech} className="border border-navy/20 px-2 py-1 text-[12px] font-medium text-navy/75">
                  {tech}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Link>
  );
}
