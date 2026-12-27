import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Signature } from "@/components/layout/Signature";
import { HeroName } from "./HeroName";
import { HeroSculpture } from "./HeroSculpture";
import { LocalTime } from "./LocalTime";

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

/**
 * Hero immersif : le nom en très grand, ancré en bas de l'écran sur toute la
 * largeur ; la sculpture 3D se place derrière et le traverse.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "hero" });

  return (
    <section
      data-nav="dark"
      className="theme-dark bg-grain bg-halo relative isolate flex min-h-[calc(100svh-var(--nav-h))] overflow-hidden bg-navy text-cloud"
    >
      <HeroSculpture
        label={t("sculpture")}
        className="absolute left-1/2 top-[64px] -z-10 aspect-square w-[92vw] -translate-x-[45%] sm:top-[4%] sm:w-[80vw] sm:-translate-x-[30%] lg:top-[48%] lg:w-[min(52vw,820px)] lg:-translate-x-[8%] lg:-translate-y-1/2"
      />

      <div className="container-x relative flex w-full flex-col justify-between gap-8 pb-5 pt-6 md:pb-8 md:pt-8">
        {/* Ligne du haut : où, pour qui, quelle heure. */}
        <div className="hero-fade flex items-start justify-between gap-6 text-cloud/70" style={delay(0)}>
          <div className="space-y-2">
            <p className="eyebrow">
              <span className="text-lime">(</span>01<span className="text-lime">)</span> — {t("location")}
            </p>
            <p className="eyebrow hidden sm:block">{t("reach")}</p>
          </div>
          <p className="eyebrow flex flex-col items-end gap-2 text-right">
            <span className="text-cloud/60">{t("localTime")}</span>
            <LocalTime locale={locale} />
          </p>
        </div>

        {/* Accroche et actions, de part et d'autre de la sculpture. */}
        <div className="mt-[70vw] grid items-end gap-7 sm:mt-[52vw] lg:mt-0 lg:grid-cols-12">
          <p
            className="hero-fade max-w-[30ch] text-[clamp(1.125rem,1.8vw,1.5rem)] font-medium leading-snug text-cloud/90 lg:col-span-5"
            style={delay(0.15)}
          >
            {t("tagline")}
          </p>
          <div
            className="hero-fade flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:col-start-8 lg:justify-end [&>a]:whitespace-nowrap"
            style={delay(0.25)}
          >
            <Link href="/realisations" className="btn-lime">
              {t("ctaPrimary")} <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
            <Link href="/contact" className="btn-line">
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>

        {/* Bas : rôle, signature, défilement, puis le nom bord à bord. */}
        <div>
          <div className="hero-fade flex items-center justify-between gap-4 border-t border-cloud/15 pt-4" style={delay(0.35)}>
            <p className="flex items-center gap-3">
              <span aria-hidden="true" className="hero-rule block h-[2px] w-10 bg-lime md:w-16" />
              <span aria-hidden="true" className="font-display text-[12px] font-semibold uppercase tracking-[0.32em] md:text-[14px]" style={{ fontStretch: "125%" }}>
                {t("role")}
              </span>
            </p>
            <div className="flex items-center gap-6">
              <Signature text={t("signature")} className="eyebrow hidden text-cloud/70 md:inline" />
              <a
                href="#after-hero"
                data-no-transition
                className="eyebrow flex min-h-[44px] items-center gap-3 text-cloud/70 transition-colors hover:text-lime"
              >
                {t("scroll")}
                <span className="relative block h-8 w-px overflow-hidden bg-cloud/15">
                  <span className="scroll-line absolute inset-0 bg-lime" />
                </span>
              </a>
            </div>
          </div>
          <div className="mt-3 md:mt-4">
            <HeroName srText={`Celso Tounkara® — ${t("role")}`} />
          </div>
        </div>
      </div>
    </section>
  );
}
