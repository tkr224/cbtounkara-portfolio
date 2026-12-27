import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { REAL_PROJECTS } from "@/data/projects";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";
import { toTile } from "@/components/projects/toTile";
import { FeaturedIndex } from "./FeaturedIndex";

/** Projets à la une : titre en bandeau, puis l'index collant. */
export async function FeaturedProjects({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "featured" });
  const projects = REAL_PROJECTS.map((p) => toTile(p, locale, t(p.kind)));
  const labels = { view: t("view"), open: t("open"), placeholder: t("placeholder"), stack: t("stack") };

  const seeAll = (
    <Link href="/realisations" className="btn-navy">
      {t("seeAll")} <span aria-hidden="true" className="btn-arrow">→</span>
    </Link>
  );

  return (
    <section data-nav="light" aria-labelledby="featured-title" className="relative border-t-2 border-navy bg-cloud pb-24 pt-14 text-navy md:pb-32 md:pt-16">
      <div className="container-x">
        {/* Titre en bandeau : étiquette à gauche, titre et intro alignés sur une ligne. */}
        <InView as="header" className="mb-14 flex flex-col gap-6 md:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="rv eyebrow text-navy/70">(03) — {t("eyebrow")}</p>
            <h2
              id="featured-title"
              className="mt-4 font-display text-[clamp(2.5rem,7vw,6.5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em]"
              style={{ fontStretch: "85%" }}
            >
              <SplitText text={t("title")} />
            </h2>
          </div>
          <p className="rv max-w-sm text-[17px] leading-relaxed text-navy/75 lg:text-right" style={{ "--d": "0.2s" } as React.CSSProperties}>
            {t("intro")}
          </p>
        </InView>

        <FeaturedIndex projects={projects} labels={labels} seeAll={seeAll} />
      </div>
    </section>
  );
}
