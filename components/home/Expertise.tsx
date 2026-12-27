import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { InView } from "@/components/motion/InView";
import { SectionHead } from "./SectionHead";

/**
 * Les sept disciplines dans une grille irrégulière : chaque case a sa taille.
 * Les noms restent en anglais dans les deux langues.
 */
const DISCIPLINES = [
  { key: "frontend", name: "Frontend", cell: "md:col-span-2 lg:col-span-5 lg:row-span-2", size: "text-[clamp(2.5rem,6vw,6rem)]", tall: true },
  { key: "backend", name: "Backend", cell: "lg:col-span-3", size: "text-[clamp(1.75rem,2.6vw,2.6rem)]" },
  { key: "uiux", name: "UI/UX Design", cell: "lg:col-span-4", size: "text-[clamp(1.75rem,2.6vw,2.6rem)]" },
  { key: "creativeDev", name: "Creative Development", cell: "md:col-span-2 lg:col-span-7", size: "text-[clamp(2rem,4vw,4rem)]" },
  { key: "motion", name: "Motion Design", cell: "lg:col-span-3", size: "text-[clamp(1.75rem,2.4vw,2.4rem)]" },
  { key: "product", name: "Digital Product Design", cell: "lg:col-span-4", size: "text-[clamp(1.75rem,2.4vw,2.4rem)]" },
  { key: "creativeTech", name: "Creative Technology", cell: "md:col-span-2 lg:col-span-5", size: "text-[clamp(1.75rem,2.8vw,2.8rem)]" },
] as const;

/** Technologies confirmées par les projets en ligne et par ce site. */
const TOOLS = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Prisma", "PostgreSQL", "Supabase", "GSAP", "Three.js", "Netlify"];

export async function Expertise({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "expertise" });

  return (
    <section data-nav="dark" aria-labelledby="expertise-title" className="theme-dark relative overflow-hidden bg-navy py-24 text-cloud md:py-32">
      <div className="container-x">
        <SectionHead index={4} eyebrow={t("eyebrow")} title={t("title")} id="expertise-title" dark />

        {/* Grille à filets : les espaces de 1 px laissent voir le fond plus clair. */}
        <InView as="ol" className="rv mt-14 grid gap-px border border-cloud/15 bg-cloud/15 md:mt-20 md:grid-cols-2 lg:grid-cols-12">
          {DISCIPLINES.map((d, i) => (
            <li
              key={d.key}
              className={`exp-cell group relative flex flex-col justify-between gap-10 bg-navy p-6 overflow-hidden md:p-8 ${d.cell} ${
                "tall" in d ? "lg:min-h-[560px]" : "lg:min-h-[270px]"
              }`}
            >
              {/* Contour lime au survol. */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 border-2 border-lime opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="font-display text-[13px] font-bold text-cloud/65 transition-colors group-hover:text-lime">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className={`exp-word font-display font-extrabold uppercase leading-[0.92] tracking-[-0.03em] ${d.size}`}>{d.name}</h3>
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cloud/75">{t(`items.${d.key}`)}</p>
              </div>
            </li>
          ))}
        </InView>

        {/* Outils : une ligne de texte, séparée par des barres obliques. */}
        <InView as="div" className="mt-10 flex flex-col gap-3 md:flex-row md:items-baseline md:gap-8">
          <h3 className="rv eyebrow shrink-0 text-cloud/65">{t("toolsTitle")}</h3>
          <p className="rv font-display text-[clamp(1rem,1.5vw,1.25rem)] font-semibold leading-relaxed text-cloud/85" style={{ "--d": "0.1s" } as React.CSSProperties}>
            {TOOLS.map((tool, i) => (
              <span key={tool}>
                {tool}
                {i < TOOLS.length - 1 && (
                  <span aria-hidden="true" className="px-2 text-lime">
                    /
                  </span>
                )}
              </span>
            ))}
          </p>
        </InView>
      </div>
    </section>
  );
}
