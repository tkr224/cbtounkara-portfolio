import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { WHATSAPP_LINK } from "@/lib/site";
import { InView } from "@/components/motion/InView";

/** Appel au contact, avant le pied de page. */
export async function HomeCta({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "cta" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <section data-nav="light" aria-labelledby="cta-title" className="bg-papier py-20 text-encre md:py-28">
      <InView as="div" className="container-x flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="cta-title" className="rv text-[clamp(2.25rem,5.4vw,5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
            {t("line1")}
            <br />
            {t("line2")}
          </h2>
          <p className="rv mt-5 text-[clamp(1.0625rem,1.5vw,1.3rem)] text-encre/75">{t("text")}</p>
        </div>
        <div className="rv flex flex-col gap-3 sm:flex-row [&>a]:whitespace-nowrap">
          <Link href="/contact#projet" className="btn-rouge">
            {t("primary")}
          </Link>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-line">
            {t("secondary")}
            <span className="sr-only">({tCommon("newTab")})</span>
          </a>
        </div>
      </InView>
    </section>
  );
}
