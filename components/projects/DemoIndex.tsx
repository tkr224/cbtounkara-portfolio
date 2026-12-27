"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";
import type { TileData } from "./ProjectTile";

type Props = {
  demos: TileData[];
  startIndex: number;
  labels: { view: string; project: string; domain: string };
};

const n2 = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Les démos en index (tableau). Sur ordinateur, une petite capture suit le
 * curseur au survol d'une ligne. Sur mobile et en mode réduit, chaque ligne
 * porte sa vignette.
 */
export function DemoIndex({ demos, startIndex, labels }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [follow, setFollow] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    setFollow(hasFinePointer() && !reduced);
  }, [reduced]);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!follow || !list || !preview) return;
    const x = gsap.quickTo(preview, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(preview, "y", { duration: 0.45, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      x(e.clientX + 24);
      y(e.clientY - 90);
    };
    list.addEventListener("pointermove", onMove);
    return () => list.removeEventListener("pointermove", onMove);
  }, [follow]);

  const current = hovered !== null ? demos[hovered] : null;

  return (
    <div>
      {/* En-têtes de colonnes (ordinateur). */}
      <div aria-hidden="true" className="eyebrow hidden grid-cols-[4rem_1fr_1fr_auto] gap-6 border-b-2 border-navy pb-3 text-navy/70 md:grid">
        <span>N°</span>
        <span>{labels.project}</span>
        <span>{labels.domain}</span>
        <span className="w-16" />
      </div>
      <ul ref={listRef} onPointerLeave={() => setHovered(null)} className="border-t-2 border-navy md:border-t-0">
        {demos.map((demo, i) => (
          <li key={demo.slug} className="border-b border-navy/20">
            <Link
              href={`/realisations/${demo.slug}`}
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              data-cursor={follow ? "view" : undefined}
              data-cursor-label={labels.view}
              className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 py-4 transition-colors hover:bg-navy hover:text-cloud md:grid-cols-[4rem_1fr_1fr_auto] md:gap-6 md:py-6 md:pl-2"
            >
              {/* Vignette : mobile, ou mode réduit. */}
              <span className={`relative block aspect-[4/3] overflow-hidden bg-navy ${follow ? "md:hidden" : "md:w-16"}`}>
                {demo.cover && <Image src={demo.cover} alt="" fill sizes="96px" className="object-cover object-left-top" />}
              </span>
              <span className={`hidden font-display text-[13px] font-bold text-navy/70 group-hover:text-cloud/70 ${follow ? "md:block" : ""}`}>{n2(startIndex + i)}</span>
              <span className="min-w-0">
                <span className="block font-display text-[clamp(1.4rem,3vw,2.5rem)] font-black uppercase leading-[0.95] tracking-[-0.03em]" style={{ fontStretch: "85%" }}>
                  {demo.name}
                </span>
                <span className="mt-1 block text-[14px] text-navy/70 group-hover:text-cloud/75 md:hidden">{demo.domain}</span>
              </span>
              <span className="hidden text-[16px] text-navy/75 group-hover:text-cloud/80 md:block">{demo.domain}</span>
              <span className="flex items-center gap-3 justify-self-end md:pr-3">
                <span className="eyebrow bg-navy px-2 py-1.5 text-cloud group-hover:bg-lime group-hover:text-navy">{demo.kindLabel}</span>
                <span aria-hidden="true" className="hidden text-[20px] transition-transform duration-300 group-hover:translate-x-1 md:inline">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Aperçu qui suit le curseur (ordinateur). */}
      {follow && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className={`pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[4/3] w-[300px] overflow-hidden bg-navy shadow-[0_30px_60px_-20px_rgb(var(--navy)/0.6)] transition-[opacity,scale] duration-300 lg:block ${
            current ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        >
          {demos.map((demo, i) =>
            demo.cover ? (
              <Image
                key={demo.slug}
                src={demo.cover}
                alt=""
                fill
                sizes="300px"
                className={`object-cover object-left-top transition-opacity duration-300 ${hovered === i ? "opacity-100" : "opacity-0"}`}
              />
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
