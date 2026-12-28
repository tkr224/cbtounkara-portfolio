"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";
import { LiveShot } from "./LiveShot";
import type { TileData } from "./toTile";

type Props = {
  demos: TileData[];
  labels: { view: string; project: string; domain: string };
};

/**
 * Les démos en index (tableau). Sur ordinateur, une petite capture suit le
 * curseur au survol d'une ligne. Sur mobile et en mode réduit, chaque ligne
 * porte sa vignette.
 */
export function DemoIndex({ demos, labels }: Props) {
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
      <div aria-hidden="true" className="eyebrow hidden grid-cols-[1fr_1fr_auto] gap-6 border-b-2 border-encre pb-3 text-encre/70 md:grid md:pl-3">
        <span>{labels.project}</span>
        <span>{labels.domain}</span>
        <span className="w-32" />
      </div>
      <ul ref={listRef} onPointerLeave={() => setHovered(null)} className="border-t-2 border-encre md:border-t-0">
        {demos.map((demo, i) => (
          <li key={demo.slug} className="border-b border-encre/20">
            <Link
              href={`/realisations/${demo.slug}`}
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className={`group grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 py-4 transition-colors hover:bg-encre hover:text-papier ${follow ? "md:grid-cols-[1fr_1fr_auto]" : "md:grid-cols-[4rem_1fr_1fr_auto]"} md:gap-6 md:py-6 md:pl-3`}
            >
              {/* Vignette : mobile, ou mode réduit. */}
              <span className={`relative block aspect-[4/3] overflow-hidden bg-encre ${follow ? "md:hidden" : "md:w-16"}`}>
                {demo.cover && <Image src={demo.cover} alt="" fill sizes="96px" className="object-cover object-left-top" />}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[clamp(1.4rem,3vw,2.5rem)] font-bold leading-[0.95] tracking-[-0.03em]">
                  {demo.name}
                </span>
                <span className="mt-1 block text-[14px] text-encre/70 group-hover:text-papier/75 md:hidden">{demo.domain}</span>
              </span>
              <span className="hidden text-[16px] text-encre/75 group-hover:text-papier/80 md:block">{demo.domain}</span>
              <span className="flex items-center gap-3 justify-self-end md:pr-3">
                <span className="eyebrow rounded-lg bg-encre px-3 py-2 text-papier group-hover:bg-rouge group-hover:text-papier">{demo.kindLabel}</span>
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
          className={`pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[16/10] w-[400px] overflow-hidden rounded-[18px] bg-encre shadow-[0_30px_60px_-20px_rgb(var(--encre)/0.6)] transition-[opacity,scale] duration-300 lg:block ${
            current ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        >
          {demos.map((demo, i) =>
            demo.cover ? (
              <div key={demo.slug} className={`absolute inset-0 transition-opacity duration-300 ${hovered === i ? "opacity-100" : "opacity-0"}`}>
                <LiveShot cover={demo.cover} film={demo.film} sizes="400px" active={hovered === i} />
              </div>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
