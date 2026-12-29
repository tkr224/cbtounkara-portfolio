import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { FORMATS, formatGNF, INCLUDED, MAINTENANCE_PER_MONTH, PLANS, PROCESS, SERVICES, type PlanId } from "@/data/services";
import { CLIENTS, DEMOS } from "@/data/projects";
import { DemoIndex } from "@/components/projects/DemoIndex";
import { toTile } from "@/components/projects/toTile";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";
import { HomeCta } from "@/components/home/HomeCta";
import { FormatsSentence } from "@/components/services/FormatsSentence";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    path: "/services",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogAlt: tMeta("ogAlt"),
  });
}

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const n2 = (i: number) => String(i + 1).padStart(2, "0");

function Check({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={`mt-[3px] shrink-0 ${className}`}>
      <path d="m3 8.4 3.2 3 6.8-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "services" });

  const planName = (id: PlanId) => PLANS.find((p) => p.id === id)!.name[locale];
  const conditions = [
    t("conditions.deposit"),
    t("conditions.hosting"),
    t("conditions.revisions"),
    t("conditions.domain"),
    t("conditions.maintenance", { price: formatGNF(MAINTENANCE_PER_MONTH, locale) }),
  ];

  const sites = [
    ...CLIENTS.map((p) => toTile(p, locale, t("sites.client"))),
    ...DEMOS.map((p) => toTile(p, locale, t("sites.demo"))),
  ];

  const toc = [
    { id: "ce-que-je-fais", label: t("servicesTitle") },
    { id: "ce-que-je-construis", label: t("formatsTitle") },
    { id: "tarifs", label: t("pricingTitle") },
    { id: "sites", label: t("sites.title") },
    { id: "toujours-inclus", label: t("includedTitle") },
    { id: "processus", label: t("processTitle") },
  ];

  return (
    <>
      {/* En-tête : titre à gauche, sommaire à droite. */}
      <header data-nav="light" className="bg-papier text-encre">
        <div className="container-x grid gap-12 pb-14 pt-14 md:pb-20 md:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1
              className="mt-8 font-display text-[clamp(2.75rem,9vw,9rem)] font-bold leading-[1] tracking-[-0.03em] [overflow-wrap:anywhere]"
             
            >
              <SplitText text={t("title")} after={<span>.</span>} onLoad />
            </h1>
            <p className="hero-fade mt-8 max-w-2xl text-[clamp(1.0625rem,1.5vw,1.3rem)] leading-snug text-encre/80" style={delay(-0.1)}>
              {t("intro")}
            </p>
          </div>
          <nav aria-label={t("toc")} className="hero-fade lg:col-span-4 lg:pt-14" style={delay(0)}>
            <p className="eyebrow border-b-2 border-encre pb-3 text-encre/70">{t("toc")}</p>
            <ol>
              {toc.map((item, i) => (
                <li key={item.id} className="border-b border-encre/15">
                  <a href={`#${item.id}`} data-no-transition className="group flex min-h-[48px] items-center gap-4 py-2 transition-colors hover:bg-encre hover:text-papier">
                    <span className="font-display text-[17px] font-bold tracking-[-0.01em]">{item.label}</span>
                    <span aria-hidden="true" className="ml-auto pr-2">
                      ↓
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      {/* Ce que je fais : lignes qui s'ouvrent. */}
      <section id="ce-que-je-fais" data-nav="light" aria-labelledby="services-title" className="bg-papier pb-20 text-encre md:pb-28">
        <div className="container-x">
          <InView as="div" className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 id="services-title" className="font-display text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em] lg:col-span-7">
              <SplitText text={t("servicesTitle")} />
            </h2>
            <p className="rv max-w-md text-[17px] leading-relaxed text-encre/75 lg:col-span-5 lg:text-right">{t("servicesIntro")}</p>
          </InView>
          <ul className="mt-10 border-t-2 border-encre md:mt-14">
            {SERVICES.map((service, i) => (
              <li key={service.key} className="border-b border-encre/20">
                <details className="service-row group" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center gap-4 py-5 transition-colors hover:text-encre/80 md:gap-8 md:py-7 [&::-webkit-details-marker]:hidden">
                    <span className="flex-1 font-display text-[clamp(1.5rem,3.6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em]">
                      {service.title[locale]}
                    </span>
                    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rouge text-papier text-[22px] font-bold transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="grid gap-5 pb-7 md:grid-cols-12">
                    <p className="text-[17px] leading-relaxed text-encre/80 md:col-span-6">{service.text[locale]}</p>
                    <div className="md:col-span-6">
                      <p className="eyebrow text-encre/70">{t("plansLabel")}</p>
                      {service.plans === "all" ? (
                        <p className="mt-2 text-[15px] font-semibold">{t("allPlans")}</p>
                      ) : (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {service.plans.map((id) => (
                            <li key={id}>
                              <a
                                href={`#plan-${id}`}
                                data-no-transition
                                className="inline-flex min-h-[32px] items-center border border-encre/30 px-2.5 text-[13px] font-medium transition-colors hover:bg-encre hover:text-papier"
                              >
                                {planName(id)}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ce que je construis : une phrase géante. */}
      <section id="ce-que-je-construis" data-nav="dark" aria-labelledby="formats-title" className="theme-dark relative bg-encre py-20 text-papier md:py-28">
        <div className="container-x relative">
          <h2 id="formats-title" className="sr-only">
            {t("formatsTitle")}
          </h2>
          <p className="mb-10 mt-4 max-w-md text-[16px] leading-relaxed text-papier/75 md:mb-14">{t("formatsIntro")}</p>
          <FormatsSentence
            lead={t("formatsLead")}
            sep={t("formatsSep")}
            last={t("formatsLast")}
            plansLabel={t("plansLabel")}
            items={FORMATS.map((f) => ({
              key: f.key,
              title: f.title[locale],
              text: f.text[locale],
              plans: f.plans.map((id) => ({ id, name: planName(id) })),
            }))}
          />
        </div>
      </section>

      {/* Tarifs : carte de prix, puis conditions. */}
      <section id="tarifs" data-nav="dark" aria-labelledby="pricing-title" className="theme-dark border-t border-papier/10 bg-encre py-20 text-papier md:py-28">
        <div className="container-x">
          <InView as="div" className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 id="pricing-title" className="font-display text-[clamp(2.5rem,7vw,6.5rem)] font-bold leading-[1] tracking-[-0.03em] lg:col-span-7">
              <SplitText text={t("pricingTitle")} />
            </h2>
            <p className="rv max-w-md text-[17px] leading-relaxed text-papier/75 lg:col-span-5 lg:text-right">{t("pricingIntro")}</p>
          </InView>

          <InView as="ol" className="mt-12 border-t-2 border-papier md:mt-16">
            {PLANS.map((plan, i) => {
              const featured = plan.featured;
              return (
                <li
                  key={plan.id}
                  id={`plan-${plan.id}`}
                  className={`rv relative grid gap-4 border-b border-papier/20 py-7 md:grid-cols-12 md:gap-8 md:py-9 ${featured ? "md:px-6 md:-mx-6 bg-papier/[0.06]" : ""}`}
                  style={delay(Math.min(i, 5) * 0.05)}
                >
                  {featured && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-rouge md:-left-0" />}
                  <div className={`md:col-span-5 ${featured ? "pl-4 md:pl-0" : ""}`}>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-[clamp(1.6rem,2.8vw,2.5rem)] font-bold leading-none tracking-[-0.025em]">
                        {plan.name[locale]}
                      </h3>
                      {featured && <span className="eyebrow bg-rouge px-2 py-1.5 text-papier">{t("popular")}</span>}
                    </div>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-papier/75">{plan.description[locale]}</p>
                  </div>
                  <ul className={`grid gap-x-6 gap-y-1.5 text-[14px] text-papier/85 sm:grid-cols-2 md:col-span-4 ${featured ? "pl-4 md:pl-0" : ""}`}>
                    {plan.features.map((feature) => (
                      <li key={feature.fr} className="flex gap-2">
                        <Check className="text-papier" />
                        {feature[locale]}
                      </li>
                    ))}
                  </ul>
                  <div className={`flex flex-col items-start gap-4 md:col-span-3 md:items-end md:text-right ${featured ? "pl-4 md:pl-0" : ""}`}>
                    <p className="flex flex-wrap items-baseline gap-x-2 md:justify-end">
                      {plan.from && <span className="text-[14px] font-semibold text-papier/75">{t("from")}</span>}
                      <span className="whitespace-nowrap font-display text-[clamp(2rem,3vw,2.75rem)] font-bold leading-none tracking-[-0.03em]">
                        {formatGNF(plan.price, locale)}
                      </span>
                      <span className="text-[14px] font-bold text-papier">GNF</span>
                    </p>
                    <Link href="/contact#projet" className={featured ? "btn-rouge" : "btn-line"}>
                      {t("planCta")}
                    </Link>
                  </div>
                </li>
              );
            })}
          </InView>

          {/* Conditions : cinq affirmations numérotées. */}
          <InView as="div" className="mt-16 md:mt-24">
            <h3 className="rv eyebrow text-papier/70">{t("conditionsTitle")}</h3>
            <ol className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {conditions.map((text, i) => (
                <li key={i} className="rv border-t border-papier/20 pt-5" style={delay(i * 0.05)}>
                  <p className="font-display text-[clamp(1.1rem,1.6vw,1.45rem)] font-bold leading-snug tracking-[-0.01em]">{text}</p>
                </li>
              ))}
            </ol>
          </InView>
        </div>
      </section>

      {/* Sites déjà faits : un site client, puis des démos. */}
      <section id="sites" data-nav="light" aria-labelledby="sites-title" className="bg-papier py-20 text-encre md:py-28">
        <div className="container-x">
          <div className="mb-10 grid gap-5 md:mb-14 lg:grid-cols-12 lg:items-end">
            <h2 id="sites-title" className="text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em] lg:col-span-7">
              {t("sites.title")}
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-encre/75 lg:col-span-5">{t("sites.intro")}</p>
          </div>
          <DemoIndex demos={sites} labels={{ view: t("sites.view"), project: t("sites.colProject"), domain: t("sites.colDomain") }} />
        </div>
      </section>

      {/* Toujours inclus : liste en deux colonnes. */}
      <section id="toujours-inclus" data-nav="light" aria-labelledby="included-title" className="border-t border-encre/15 bg-papier py-20 text-encre md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="included-title" className="mt-6 font-display text-[clamp(2.25rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              {t("includedTitle")}
            </h2>
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-encre/75">{t("includedIntro")}</p>
          </div>
          <InView as="ul" className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {INCLUDED.map((item, i) => (
              <li key={item.title.fr} className="rv flex gap-4 border-t border-encre/20 py-5" style={delay((i % 2) * 0.06)}>
                <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-encre text-papier">
                  <Check className="mt-0" />
                </span>
                <span>
                  <h3 className="text-[18px] font-bold tracking-[-0.01em]">{item.title[locale]}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-encre/75">{item.text[locale]}</p>
                </span>
              </li>
            ))}
          </InView>
        </div>
      </section>

      {/* Processus : frise verticale. */}
      <section id="processus" data-nav="dark" aria-labelledby="process-title" className="theme-dark bg-encre py-20 text-papier md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <h2 id="process-title" className="mt-6 font-display text-[clamp(2.25rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                {t("processTitle")}
              </h2>
              <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-papier/75">{t("processIntro")}</p>
            </div>
          </div>
          <InView as="ol" className="relative lg:col-span-7 lg:col-start-6">
            <span aria-hidden="true" className="absolute bottom-4 left-[1.6rem] top-4 w-px bg-papier/20 md:left-[2.4rem]" />
            {PROCESS.map((step, i) => (
              <li key={step.title.fr} className="rv relative grid grid-cols-[3.25rem_1fr] gap-5 pb-10 md:grid-cols-[5rem_1fr] md:gap-8" style={delay(i * 0.07)}>
                <span className="relative z-10 flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-encre font-display text-[22px] font-bold text-papier ring-1 ring-papier/25 md:h-20 md:w-20 md:text-[34px]">
                  {i + 1}
                </span>
                <span className="pt-2 md:pt-4">
                  <h3 className="font-display text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.01em]">
                    {step.title[locale]}
                  </h3>
                  <p className="mt-2 max-w-lg text-[16px] leading-relaxed text-papier/75">{step.text[locale]}</p>
                </span>
              </li>
            ))}
          </InView>
        </div>
      </section>

      <HomeCta locale={locale} />
    </>
  );
}
