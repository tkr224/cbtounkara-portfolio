"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { TileData } from "@/components/projects/ProjectTile";
import { PlaceholderLabel, ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";

type Props = {
  projects: TileData[];
  labels: { view: string; open: string; placeholder: string; stack: string };
  seeAll: React.ReactNode;
};

const n2 = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Projets à la une en « index collant » : sur ordinateur, la liste des noms
 * reste à gauche pendant que les visuels défilent à droite, et le nom du
 * projet visible s'allume. Sur mobile et en mode réduit : blocs empilés.
 */
export function FeaturedIndex({ projects, labels, seeAll }: Props) {
  const [active, setActive] = useState(0);
  const panels = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    panels.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
      {/* Index collant (ordinateur). */}
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky-index sticky top-[calc(var(--nav-h)+3rem)]">
          <ol className="border-t-2 border-navy">
            {projects.map((p, i) => (
              <li key={p.slug} className="border-b border-navy/15">
                <Link
                  href={`/realisations/${p.slug}`}
                  aria-current={active === i ? "true" : undefined}
                  className={`group flex items-baseline gap-4 py-4 transition-colors duration-300 ${active === i ? "text-navy" : "text-navy/60 hover:text-navy"}`}
                >
                  <span className="font-display text-[13px] font-bold text-navy/75">{n2(i)}</span>
                  <span
                    className="font-display text-[clamp(1.75rem,3vw,3.25rem)] font-black uppercase leading-[0.95] tracking-[-0.03em] transition-transform duration-500 ease-out group-aria-[current]:translate-x-2"
                    style={{ fontStretch: "85%" }}
                  >
                    {p.name}
                  </span>
                  <span aria-hidden="true" className={`ml-auto h-2.5 w-2.5 shrink-0 bg-navy transition-opacity ${active === i ? "opacity-100" : "opacity-0"}`} />
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-8">{seeAll}</div>
        </div>
      </div>

      {/* Visuels qui défilent. */}
      <div className="space-y-20 lg:col-span-7 lg:space-y-[22vh] lg:pb-[10vh]">
        {projects.map((p, i) => (
          <article key={p.slug} ref={(el) => void (panels.current[i] = el)} data-index={i}>
            <Link
              href={`/realisations/${p.slug}`}
              data-cursor="view"
              data-cursor-label={labels.view}
              className="tile group block focus-visible:outline-offset-8"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                <div className="tile-img absolute inset-0">
                  {p.cover ? (
                    <Image src={p.cover} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-left-top" />
                  ) : (
                    <ProjectPlaceholder name={p.name} />
                  )}
                </div>
                {!p.cover && <PlaceholderLabel label={labels.placeholder} />}
                <div aria-hidden="true" className="tile-reveal absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-navy px-5 py-4 text-cloud">
                  <span className="font-display text-[15px] font-bold uppercase tracking-[0.06em]">{labels.open}</span>
                  <span className="flex h-9 w-9 items-center justify-center bg-lime text-navy">→</span>
                </div>
              </div>
              {/* Nom : visible ici sur mobile, dans l'index sur ordinateur. */}
              <h3
                className="mt-5 flex items-baseline gap-3 font-display text-[clamp(2.25rem,9vw,3.5rem)] font-black uppercase leading-[0.9] tracking-[-0.035em] lg:sr-only"
                style={{ fontStretch: "85%" }}
              >
                <span className="text-[13px] font-bold tracking-normal text-navy/70">{n2(i)}</span>
                {p.name}
              </h3>
            </Link>
            <div className="mt-4 grid gap-3 border-t border-navy/15 pt-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className="eyebrow text-navy/70">{p.domain}</p>
                <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-navy/80">{p.summary}</p>
              </div>
              {p.stack.length > 0 && (
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] font-medium text-navy/70 sm:max-w-[16rem] sm:justify-end" aria-label={labels.stack}>
                  {p.stack.slice(0, 5).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
        <div className="lg:hidden">{seeAll}</div>
      </div>
    </div>
  );
}
