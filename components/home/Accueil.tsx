import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { REAL_PROJECTS } from "@/data/projects";
import { InView } from "@/components/motion/InView";
import { LiveShot } from "@/components/projects/LiveShot";
import { Film } from "./Film";

/** Dessin de la grille : deux tailles qui alternent, jamais trois cartes pareilles. */
const LARGES = new Set(["trouvetout224", "carnet-plus", "doigtee"]);

function Visuel({ slug }: { slug: string }) {
  const p = REAL_PROJECTS.find((x) => x.slug === slug)!;
  if (slug === "karan") {
    return <Image src="/voyage/k-joie.webp" alt="" width={640} height={640} className="carte-img absolute inset-x-0 -bottom-[14%] mx-auto w-[88%] max-w-[440px]" />;
  }
  if (slug === "pres-dici") {
    return <Image src="/voyage/tresses.webp" alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="carte-img object-cover object-[50%_30%]" />;
  }
  if (slug === "passpay") {
    return (
      <div className="carte-img absolute left-1/2 top-[12%] aspect-[4/5] w-[62%] max-w-[300px] -translate-x-1/2 overflow-hidden rounded-t-[26px] border-4 border-b-0 border-encre bg-papier">
        <LiveShot cover={p.portrait!.cover} film={p.portrait} sizes="300px" />
      </div>
    );
  }
  return (
    <div className="carte-img absolute left-[7%] top-[13%] aspect-[16/10] w-[86%] overflow-hidden rounded-t-[18px] border-4 border-b-0 border-encre bg-papier">
      <LiveShot cover={p.cover!} film={p.film} sizes="(min-width: 768px) 52vw, 86vw" />
    </div>
  );
}

/** L'accueil du studio, au bout du voyage. */
export async function Accueil({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <div id="accueil" tabIndex={-1} data-nav="light" className="bg-papier text-encre outline-none">
      <section className="container-x grid gap-8 pb-12 pt-[calc(var(--nav-h)+3.5rem)] md:pb-16 md:pt-[calc(var(--nav-h)+5.5rem)] lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-12">
        <h1 className="text-[clamp(2.75rem,6.6vw,6.25rem)] font-bold leading-[1] tracking-[-0.03em]">
          {t("title1")}
          <br />
          {t("title2")}
        </h1>
        <div className="pb-2">
          <p className="mb-6 max-w-[30ch] text-[clamp(1.125rem,1.6vw,1.375rem)] leading-snug">{t("intro")}</p>
          <Film />
        </div>
      </section>

      <section id="projets" aria-label={t("projects")} className="container-x">
        <InView as="ul" className="grid gap-4 md:grid-cols-12 md:gap-5">
          {REAL_PROJECTS.map((projet) => (
            <li key={projet.slug} className={`rv ${LARGES.has(projet.slug) ? "md:col-span-7" : "md:col-span-5"}`}>
              <Link href={`/realisations/${projet.slug}`} className="carte group block overflow-hidden rounded-[26px] border-2 border-encre/10 transition-colors duration-300 hover:border-rouge">
                <div aria-hidden="true" className={`relative overflow-hidden bg-[#f1f1f1] md:h-[clamp(290px,27vw,400px)] ${LARGES.has(projet.slug) ? "h-[calc(50vw+4px)]" : "h-[270px]"}`}>
                  <Visuel slug={projet.slug} />
                </div>
                <div className="relative flex min-h-[104px] items-center justify-between gap-4 bg-papier px-6 py-5 md:px-8">
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/logos/${projet.slug}.svg`} alt={projet.name} className="h-9 w-auto md:h-10" />
                    <p className="mt-2 text-[16px] text-encre/70">{projet.domain[locale]}</p>
                  </div>
                  <svg width="26" height="26" viewBox="0 0 22 22" aria-hidden="true" className="shrink-0 text-rouge transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                    <path d="M4 18L18 4M7 4h11v11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </Link>
            </li>
          ))}
          <li className="rv md:col-span-12">
            <div className="flex flex-col gap-5 rounded-[26px] bg-encre px-7 py-10 text-papier sm:flex-row sm:items-center sm:gap-8 md:px-12 md:py-12">
              <span aria-hidden="true" className="flex gap-3">
                <i className="h-6 w-6 rounded-full bg-papier" />
                <i className="h-6 w-6 rounded-full bg-papier" />
                <i className="h-6 w-6 rounded-full bg-rouge" />
              </span>
              <p className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-none tracking-[-0.02em]">{t("soon")}</p>
              <p className="text-[clamp(1.0625rem,1.6vw,1.375rem)] text-papier/80">{t("soonText")}</p>
            </div>
          </li>
        </InView>
      </section>

      <section className="container-x flex flex-col gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-28">
        <h2 className="max-w-[18ch] text-balance text-[clamp(2rem,4.2vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.025em]">{t("clientTitle")}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/services" className="btn-encre">
            {t("clientServices")}
          </Link>
          <Link href="/contact" className="btn-line">
            {t("clientContact")}
          </Link>
        </div>
      </section>
    </div>
  );
}
