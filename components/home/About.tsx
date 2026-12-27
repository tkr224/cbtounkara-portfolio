import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";

const PILLARS = ["vision", "method", "reach"] as const;
const SUP = ["¹", "²", "³"];
const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

/**
 * À propos, en double page de magazine : le texte à gauche (titre, citation,
 * notes de bas de page), le portrait pleine hauteur collé au bord à droite,
 * puis la méthode en frise.
 */
export async function About({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "about" });
  const steps = t.raw("process") as string[];

  return (
    <section id="after-hero" data-nav="light" aria-labelledby="about-title" className="relative overflow-hidden bg-cloud py-24 text-navy md:py-32">
      {/* Mot en contour, en fond. */}
      <p
        aria-hidden="true"
        className="watermark absolute -left-[0.04em] top-6 whitespace-nowrap font-display text-[clamp(5rem,19vw,20rem)] font-black uppercase leading-none tracking-[-0.05em] text-navy/25 md:top-10"
        style={{ fontStretch: "80%" }}
      >
        {t("eyebrow")}
      </p>

      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Portrait : en tête sur mobile, colonne de droite collée au bord sur ordinateur. */}
        <InView as="div" className="lg:order-2 lg:col-span-5 lg:-mr-[clamp(1.25rem,4vw,3rem)]">
          <figure className="rv relative lg:h-full">
            <div className="relative aspect-[4/5] overflow-hidden bg-navy lg:aspect-auto lg:h-full lg:min-h-[640px]">
              <Image
                src="/celso.jpg"
                alt={t("portraitAlt")}
                fill
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover grayscale-[35%]"
              />
            </div>
            <figcaption className="eyebrow mt-3 flex items-center justify-between gap-4 text-navy/70 lg:pr-[clamp(1.25rem,4vw,3rem)]">
              <span>Celso Tounkara®</span>
              <span>{t("portraitCaption")}</span>
            </figcaption>
          </figure>
        </InView>

        <InView as="div" className="lg:order-1 lg:col-span-7 lg:pt-[18vw] xl:pt-56">
          <p className="rv eyebrow flex items-center gap-3 text-navy/70">
            <span aria-hidden="true" className="block h-2.5 w-2.5 bg-navy" />
            (02) — {t("eyebrow")}
          </p>
          <h2
            id="about-title"
            className="mt-6 font-display text-[clamp(2.25rem,5.4vw,5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]"
            style={{ fontStretch: "92%" }}
          >
            <SplitText text={t("title")} delay={0.05} />
          </h2>

          {/* La déclaration, en grande citation. */}
          <blockquote className="rv relative mt-12 border-l-[3px] border-navy pl-6 md:mt-16 md:pl-10" style={delay(0.15)}>
            <span aria-hidden="true" className="absolute -left-1 -top-10 font-display text-[110px] font-black leading-none text-navy/15 md:-top-14 md:text-[150px]">
              «
            </span>
            <p className="font-display text-[clamp(1.5rem,2.7vw,2.5rem)] font-semibold leading-[1.15] tracking-[-0.02em]" style={{ fontStretch: "96%" }}>
              {t.rich("statement", {
                hl: (chunks) => <span className="bg-navy px-[0.15em] text-cloud [box-decoration-break:clone]">{chunks}</span>,
              })}
            </p>
          </blockquote>

          {/* Vision, méthode, partout : en notes de bas de page. */}
          <ol className="mt-14 space-y-5 border-t border-navy/20 pt-6">
            {PILLARS.map((key, i) => (
              <li key={key} className="rv grid grid-cols-[2.5rem_1fr] gap-x-3 sm:grid-cols-[2.5rem_9rem_1fr]" style={delay(0.2 + i * 0.07)}>
                <span aria-hidden="true" className="font-display text-[28px] font-black leading-none">
                  {SUP[i]}
                </span>
                <h3 className="eyebrow pt-1.5 text-navy/70">{t(`pillars.${key}.title`)}</h3>
                <p className="col-start-2 mt-2 text-[16px] leading-relaxed text-navy/80 sm:col-start-3 sm:mt-0">{t(`pillars.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </InView>
      </div>

      {/* Méthode : une frise en cinq temps. */}
      <InView as="div" className="container-x relative mt-20 md:mt-28">
        <h3 className="rv eyebrow text-navy/70">{t("processTitle")}</h3>
        <ol className="mt-6 flex flex-col border-t-2 border-navy lg:flex-row">
          {steps.map((step, i) => (
            <li
              key={step}
              className="rv flex items-center gap-4 border-b border-navy/15 py-4 lg:flex-1 lg:flex-col lg:items-start lg:gap-3 lg:border-b-0 lg:py-6 lg:pr-4"
              style={delay(i * 0.08)}
            >
              <span className="flex items-center gap-3 font-display text-[14px] font-bold text-navy/70">
                {String(i + 1).padStart(2, "0")}
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="hidden h-px w-10 bg-navy/30 lg:block xl:w-20" />
                )}
              </span>
              <span className="font-display text-[clamp(1.15rem,1.6vw,1.5rem)] font-bold uppercase leading-[1.05]" style={{ fontStretch: "88%" }}>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </InView>
    </section>
  );
}
