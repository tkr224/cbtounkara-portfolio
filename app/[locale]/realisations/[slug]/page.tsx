import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { buildMetadata, localizedPath } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { confirmed, domainOf, getProject, PROJECTS, REAL_PROJECTS } from "@/data/projects";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";
import { LiveShot } from "@/components/projects/LiveShot";
import { PlaceholderLabel, ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// Seuls les projets de data/projects.ts existent : les autres adresses donnent la 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PROJECTS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const t = await getTranslations({ locale, namespace: "project" });
  const kind = project.kind === "demo" ? `${t("demoBadge")} · ` : "";
  return buildMetadata({
    locale,
    path: `/realisations/${slug}`,
    title: project.name,
    description: `${kind}${project.summary[locale]}`,
    ogAlt: t("coverAlt", { name: project.name }),
  });
}

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations({ locale, namespace: "project" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  // On navigue entre projets du studio, ou entre sites faits et démos.
  const studio = project.kind === "project";
  const group = studio ? REAL_PROJECTS : PROJECTS.filter((p) => p.kind !== "project");
  const index = group.indexOf(project);
  const total = group.length;
  const prev = group[(index - 1 + total) % total];
  const next = group[(index + 1) % total];
  const isDemo = project.kind === "demo";
  const back = studio ? "/realisations" : "/services#sites";
  const backLabel = studio ? t("back") : t("backSites");

  const description = confirmed(project.description)?.[locale] ?? project.summary[locale];
  const role = confirmed(project.role)?.[locale];
  const features = confirmed(project.features);
  const stack = confirmed(project.stack);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    url: `${SITE_URL}${localizedPath(locale, `/realisations/${slug}`)}`,
    description,
    inLanguage: locale,
    creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    ...(project.url && { sameAs: project.url }),
  };

  const visitLabel = isDemo ? t("visitDemo") : t("visit");
  const meta = [
    { label: t("domain"), value: project.domain[locale] },
    role && { label: t("role"), value: role },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* En-tête encre, découpé en biais vers le blanc. */}
      <header data-nav="dark" className="theme-dark relative z-10 bg-encre pb-14 text-papier md:pb-20">
        <div className="container-x relative pt-8 md:pt-10">
          <div className="hero-fade flex flex-wrap items-center justify-between gap-4" style={delay(-0.3)}>
            <Link href={back} className="btn-line min-h-[44px] px-5 text-[16px]">
              <span aria-hidden="true">←</span> {backLabel}
            </Link>
            <p className="eyebrow text-papier/65">{t("position", { index: index + 1, total })}</p>
          </div>

          <h1
            className="mt-14 font-display text-[clamp(2.5rem,11vw,11rem)] font-bold leading-[1] tracking-[-0.03em] [overflow-wrap:anywhere] md:mt-20"
           
          >
            <SplitText text={project.name} onLoad />
          </h1>

          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start">
            <p className="hero-fade flex flex-wrap items-center gap-3 lg:col-span-4" style={delay(-0.15)}>
              <span className={`eyebrow px-2.5 py-1.5 ${isDemo ? "bg-rouge text-papier" : "border border-papier/30 text-papier/80"}`}>
                {isDemo ? t("demoBadge") : studio ? t("projectBadge") : t("clientBadge")}
              </span>
              <span className="eyebrow text-papier/70">{project.domain[locale]}</span>
            </p>
            <div className="hero-fade lg:col-span-7 lg:col-start-6" style={delay(-0.1)}>
              <p className="text-[clamp(1.125rem,1.7vw,1.5rem)] leading-snug text-papier/85">{project.summary[locale]}</p>
              {project.slogan && (
                <p className="mt-4 font-display text-[18px] font-bold tracking-[0.02em] text-papier">« {project.slogan[locale]} »</p>
              )}
              {/* Sur mobile, le bouton est ici ; sur ordinateur, dans la fiche. */}
              {project.url ? (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-rouge mt-7 lg:hidden">
                {visitLabel} <span aria-hidden="true" className="btn-arrow">↗</span>
                <span className="sr-only">({tCommon("newTab")})</span>
              </a>
              ) : (
                <p className="mt-7 inline-block rounded-[14px] border border-papier/40 px-5 py-3 font-semibold text-papier lg:hidden">{t("soon")}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Le site en mouvement, en entier, à cheval sur la découpe. */}
      <div className="hero-fade relative bg-papier pt-6 md:pt-10" style={delay(0.05)}>
        <div className="relative mx-auto aspect-[16/10] w-[94vw] max-w-[1280px] overflow-hidden rounded-[22px] bg-encre shadow-[0_40px_80px_-40px_rgb(var(--encre)/0.6)]">
          {project.cover ? (
            <LiveShot cover={project.cover} film={project.film} alt={t("coverAlt", { name: project.name })} sizes="(min-width: 1360px) 1280px, 94vw" priority />
          ) : (
            <>
              <ProjectPlaceholder name={project.name} />
              <PlaceholderLabel label={t("placeholder")} />
            </>
          )}
        </div>
      </div>

      {/* Article : chapeau, fiche collante, fonctionnalités, captures. */}
      <section data-nav="light" className="bg-papier py-16 text-encre md:py-24">
        <div className="container-x grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <InView as="div" className="lg:col-span-8">
            <h2 className="rv eyebrow text-encre/70">{t("about")}</h2>
            <p
              className="rv mt-5 font-display text-[clamp(1.6rem,3vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em]"
              style={delay(0.08)}
            >
              {description}
            </p>
            {isDemo && (
              <p className="rv mt-10 flex max-w-xl items-start gap-5" style={delay(0.15)}>
                {/* Tampon « Démo », incliné. */}
                <span aria-hidden="true" className="eyebrow shrink-0 -rotate-6 border-2 border-encre px-3 py-2 text-[13px] text-encre">
                  {t("demoBadge")}
                </span>
                <span className="text-[15px] leading-relaxed text-encre/80">{t("demoNotice")}</span>
              </p>
            )}
          </InView>

          {/* Fiche : collante sur ordinateur, juste après le chapeau sur mobile. */}
          <aside className="lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <h2 className="eyebrow border-b-2 border-encre pb-3 text-encre/70">{t("sheet")}</h2>
              <dl>
                {meta.map((item) => (
                  <div key={item.label} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-encre/15 py-4">
                    <dt className="eyebrow pt-1 text-encre/70">{item.label}</dt>
                    <dd className="text-[16px] font-semibold">{item.value}</dd>
                  </div>
                ))}
                {stack && (
                  <div className="grid grid-cols-[8rem_1fr] gap-4 border-b border-encre/15 py-4">
                    <dt className="eyebrow pt-1 text-encre/70">{t("stack")}</dt>
                    <dd className="text-[15px] font-medium leading-relaxed text-encre/85">{stack.join(" · ")}</dd>
                  </div>
                )}
                {project.url && (
                <div className="grid grid-cols-[8rem_1fr] gap-4 border-b border-encre/15 py-4">
                  <dt className="eyebrow pt-1 text-encre/70">{t("site")}</dt>
                  <dd>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-[16px] font-semibold underline decoration-encre/30 decoration-2 underline-offset-4 hover:decoration-encre"
                    >
                      {domainOf(project.url)} <span aria-hidden="true">↗</span>
                      <span className="sr-only">({tCommon("newTab")})</span>
                    </a>
                  </dd>
                </div>
                )}
              </dl>
              {project.url ? (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-rouge mt-6 hidden w-full lg:inline-flex">
                {visitLabel} <span aria-hidden="true" className="btn-arrow">↗</span>
                <span className="sr-only">({tCommon("newTab")})</span>
              </a>
              ) : (
                <p className="mt-6 hidden rounded-[14px] border-2 border-encre px-5 py-3 text-center font-semibold text-encre lg:block">{t("soon")}</p>
              )}
            </div>
          </aside>

          {features && features.length > 0 && (
            <InView as="div" className="lg:col-span-8">
              <h2 className="rv eyebrow text-encre/70">{t("features")}</h2>
              <ol className="mt-5 grid gap-x-10 border-t-2 border-encre sm:grid-cols-2">
                {features.map((feature, i) => (
                  <li key={feature.fr} className="rv flex gap-4 border-b border-encre/15 py-4" style={delay(Math.min(i, 6) * 0.05)}>
                    <span className="font-display text-[13px] font-bold leading-7 text-encre/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[16px] leading-7">{feature[locale]}</span>
                  </li>
                ))}
              </ol>
            </InView>
          )}

          {/* Captures : une grande, une petite décalée. */}
          {project.gallery.length > 0 && (
            <div className="lg:col-span-8">
              <h2 className="eyebrow text-encre/70">{t("gallery")}</h2>
              <InView as="ul" className="mt-5 grid grid-cols-12 gap-4 md:gap-6">
                {project.gallery.map((src, i) => (
                  <li
                    key={i}
                    className={`rv relative overflow-hidden rounded-[22px] bg-encre ${
                      i % 2 === 0 ? "col-span-12 aspect-[16/10] md:col-span-8" : "col-span-8 col-start-5 aspect-[4/5] md:col-span-4 md:col-start-auto md:mt-24"
                    }`}
                    style={delay(i * 0.08)}
                  >
                    {src ? (
                      <Image src={src} alt={t("coverAlt", { name: project.name })} fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover object-left-top" />
                    ) : (
                      <>
                        <ProjectPlaceholder name={project.name} showName={i % 2 === 0} />
                        <PlaceholderLabel label={t("placeholder")} />
                      </>
                    )}
                  </li>
                ))}
              </InView>
            </div>
          )}
        </div>
      </section>

      {/* Projet suivant en très grand, précédent en petit, puis retour. */}
      <nav data-nav="dark" aria-label={backLabel} className="theme-dark bg-encre text-papier">
        <Link href={`/realisations/${next.slug}`} rel="next" className="group relative block overflow-hidden border-b border-papier/10">
          <span className="container-x relative z-10 flex flex-col gap-6 py-14 md:py-20">
            <span className="eyebrow flex items-center gap-3 text-papier/70 group-hover:text-papier/80">
              {t("next")} <span aria-hidden="true">→</span>
            </span>
            <span
              className="block font-display text-[clamp(2.75rem,10vw,9rem)] font-bold leading-[1] tracking-[-0.03em] transition-colors group-hover:text-papier/80"
             
            >
              {next.name}
            </span>
            <span className="text-[15px] text-papier/70">{next.domain[locale]}</span>
          </span>
          {/* Aperçu du projet suivant, révélé au survol (ordinateur). */}
          {next.cover && (
            <span aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[38%] opacity-0 transition-opacity duration-500 group-hover:opacity-40 lg:block">
              <Image src={next.cover} alt="" fill sizes="38vw" className="object-cover object-left-top" />
            </span>
          )}
        </Link>
        <div className="container-x flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/realisations/${prev.slug}`} rel="prev" className="group flex min-h-[44px] flex-wrap items-center gap-3">
            <span aria-hidden="true">←</span>
            <span className="eyebrow text-papier/70 group-hover:text-papier/80">{t("prev")}</span>
            <span className="font-display text-[18px] font-bold">{prev.name}</span>
          </Link>
          <Link href={back} className="btn-line">
            <span aria-hidden="true">←</span> {backLabel}
          </Link>
        </div>
      </nav>
    </article>
  );
}
