import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CALENDLY_LINK, EMAIL } from "@/lib/site";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";

/** Appel à l'action final, avant le pied de page. */
export async function HomeCta({ locale, index = 6 }: { locale: Locale; index?: number }) {
  const t = await getTranslations({ locale, namespace: "cta" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <section data-nav="light" aria-labelledby="cta-title" className="home-cta relative overflow-hidden bg-cloud py-24 text-navy md:py-40">
      <InView as="div" className="container-x">
        <p className="rv eyebrow flex items-center gap-3 text-navy/70">
          <span aria-hidden="true" className="block h-2.5 w-2.5 bg-navy" />
          ({String(index).padStart(2, "0")}) — {t("eyebrow")}
        </p>

        <h2
          id="cta-title"
          className="mt-8 font-display text-[clamp(2.5rem,9vw,9rem)] font-black uppercase leading-[0.86] tracking-[-0.04em]"
          style={{ fontStretch: "88%" }}
        >
          <span className="block">
            <SplitText text={t("line1")} />
          </span>
          {/* Surligné lime : texte navy sur lime, contraste élevé. */}
          <span className="mt-2 inline-block bg-lime px-[0.08em] md:ml-[0.9em]">
            <SplitText text={t("line2")} offset={3} />
          </span>
        </h2>

        <div className="mt-14 grid gap-10 border-t border-navy/15 pt-10 md:mt-20 lg:grid-cols-12">
          <p className="rv text-[clamp(1.125rem,1.6vw,1.375rem)] font-medium leading-snug text-navy/80 lg:col-span-5" style={{ "--d": "0.2s" } as React.CSSProperties}>
            {t("text")}
          </p>
          <div className="rv flex flex-col gap-3 sm:flex-row lg:col-span-7 lg:justify-end [&>a]:whitespace-nowrap" style={{ "--d": "0.3s" } as React.CSSProperties}>
            <Link href="/contact" className="btn-navy">
              {t("primary")} <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
            <a href={CALENDLY_LINK} target="_blank" rel="noopener noreferrer" className="btn-line">
              {t("secondary")} <span aria-hidden="true">↗</span>
              <span className="sr-only">({tCommon("newTab")})</span>
            </a>
          </div>
        </div>

        <p className="rv mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-2" style={{ "--d": "0.4s" } as React.CSSProperties}>
          <span className="eyebrow text-navy/65">{t("orWrite")}</span>
          <a
            href={`mailto:${EMAIL}`}
            className="break-all font-display text-[clamp(1.25rem,3vw,2.5rem)] font-bold tracking-[-0.02em] underline decoration-navy/25 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-navy"
          >
            {EMAIL}
          </a>
        </p>
      </InView>
    </section>
  );
}
