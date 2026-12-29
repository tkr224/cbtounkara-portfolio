import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { REAL_PROJECTS } from "@/data/projects";
import { InView } from "@/components/motion/InView";
import { LiveShot } from "@/components/projects/LiveShot";
import { Trois } from "@/components/motion/Trois";
import { Bientot } from "./Bientot";
import { Film } from "./Film";
import { Vie } from "./Vie";

/** Dessin de la grille : deux tailles qui alternent, jamais trois cartes pareilles. */
const LARGES = new Set(["trouvetout224", "carnet-plus", "doigtee", "dropbrief"]);

type Mots = { sold: string; booked: string; noted: string; received: string };

/** Le visuel d'une carte, et le petit moment qu'elle joue (classe `joue`, posée par <Vie>). */
function Visuel({ slug, mots }: { slug: string; mots: Mots }) {
  const p = REAL_PROJECTS.find((x) => x.slug === slug)!;
  if (slug === "karan") {
    return (
      <div className="k-saute absolute inset-x-0 -bottom-[23%] mx-auto aspect-square w-[88%] max-w-[440px]">
        <Image src="/voyage/k-joie.webp" alt="" width={640} height={640} className="k-repos absolute inset-0 h-full w-full" />
        <Image src="/voyage/k-salut.webp" alt="" width={640} height={640} className="k-actif absolute inset-0 h-full w-full" />
      </div>
    );
  }
  if (slug === "pres-dici") {
    return (
      <>
        <Image src="/voyage/tresses.webp" alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="carte-img object-cover object-[50%_30%]" />
        {/* Le point choisit une heure, et c'est réservé. */}
        <div className="absolute inset-x-0 bottom-[8%] flex justify-center gap-2 text-[18px] font-semibold text-encre">
          <span className="rounded-[12px] bg-papier px-4 py-2.5">14:00</span>
          <span className="heure relative rounded-[12px] bg-papier px-4 py-2.5">
            15:00
            <i className="choisit absolute left-1/2 top-1/2 -ml-3 -mt-3 h-6 w-6 rounded-full bg-encre" />
            <b className="surgit absolute bottom-[calc(100%+12px)] left-1/2 -ml-[80px] w-[160px] rounded-[14px] bg-[#C8F04A] py-2 text-center font-semibold">{mots.booked}</b>
          </span>
          <span className="rounded-[12px] bg-papier px-4 py-2.5">16:00</span>
        </div>
      </>
    );
  }
  if (slug === "passpay") {
    return (
      <>
        <div className="absolute left-1/2 top-1/2 grid w-[520px] -translate-x-1/2 -translate-y-1/2 grid-cols-7 gap-2 md:w-[620px]">
          {Array.from({ length: 35 }, (_, i) => {
            const n = (i * 7 + Math.floor(i / 7) * 3) % 20;
            return (
              <span
                key={i}
                className="abo block aspect-square [clip-path:inset(8%_round_17%)]"
                style={
                  {
                    "--d": `${Math.hypot((i % 7) - 3, Math.floor(i / 7) - 2) * 90 - 60}ms`,
                    backgroundImage: "url(/voyage/abonnements.webp)",
                    backgroundSize: "500% 400%",
                    backgroundPosition: `${(n % 5) * 25}% ${(Math.floor(n / 5) * 100) / 3}%`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
        <div className="carte-img absolute left-1/2 top-[12%] aspect-[4/5] w-[50%] max-w-[240px] -translate-x-1/2 overflow-hidden rounded-t-[26px] border-4 border-b-0 border-encre bg-papier">
          <LiveShot cover={p.portrait!.cover} film={p.portrait} sizes="300px" />
        </div>
      </>
    );
  }
  return (
    <>
      <div className="carte-img absolute left-[7%] top-[13%] aspect-[16/10] w-[86%] overflow-hidden rounded-t-[18px] border-4 border-b-0 border-encre bg-papier">
        <LiveShot cover={p.cover!} film={p.film} sizes="(min-width: 768px) 52vw, 86vw" />
      </div>
      {slug === "trouvetout224" && (
        <p className="tampon absolute right-[9%] top-[34%] rounded-xl border-[6px] border-rouge bg-papier px-4 text-[clamp(1.75rem,4vw,3.25rem)] font-extrabold leading-tight text-rouge">{mots.sold}</p>
      )}
      {slug === "carnet-plus" && (
        <div className="papier absolute bottom-[9%] right-[5%] rounded-[16px] border-4 border-encre bg-papier px-5 pb-2 pt-1">
          <p className="ecrit encre-coule !text-[clamp(1.75rem,4vw,3.25rem)] text-[#1f3fae]">{mots.noted}</p>
        </div>
      )}
      {slug === "dropbrief" && (
        <p className="papier absolute bottom-[9%] right-[5%] flex items-center gap-3 rounded-[16px] border-4 border-encre bg-[#2B47E0] px-5 py-3 text-[clamp(1.25rem,2.6vw,2.25rem)] font-bold leading-none text-papier">
          <svg viewBox="0 0 24 24" className="h-[0.95em] w-[0.95em]" aria-hidden="true">
            <path d="M3 13l6 6L21 5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {mots.received}
        </p>
      )}
      {slug === "doigtee" && (
        <div className="absolute inset-x-0 bottom-[8%] flex justify-center gap-[1%]">
          {[..."DOIGTEE"].map((c, i) => (
            <span key={i} className="frappe grid aspect-[8/9] w-[9.5%] place-items-center rounded-[18%] border-[3px] border-encre bg-papier text-[clamp(1rem,2.3vw,1.9rem)] font-semibold text-encre" style={{ "--d": `${i * 130}ms` } as React.CSSProperties}>
              {c}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

/** L'accueil du studio, au bout du voyage. */
export async function Accueil({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const v = await getTranslations({ locale, namespace: "voyage" });
  const mots: Mots = { sold: v("tt.sold"), booked: v("pd.booked"), noted: t("noted"), received: t("received") };

  return (
    <div id="accueil" tabIndex={-1} data-nav="light" className="bg-papier text-encre outline-none">
      <section className="container-x grid gap-8 pb-12 pt-[calc(var(--nav-h)+3.5rem)] md:pb-16 md:pt-[calc(var(--nav-h)+5.5rem)] lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-12">
        <div>
        <Trois className="mb-5 text-[clamp(2.5rem,4.6vw,4.25rem)] md:mb-7" />
        <h1 className="text-[clamp(2.75rem,6.6vw,6.25rem)] font-bold leading-[1] tracking-[-0.03em]">
          <span className="ligne-titre">
            <span data-monte className="block">
              {t("title1")}
            </span>
          </span>
          <span className="ligne-titre">
            <span data-monte className="block">
              {t("title2")}
            </span>
          </span>
        </h1>
        </div>
        <div data-suit className="pb-2">
          <p className="mb-6 max-w-[30ch] text-[clamp(1.125rem,1.6vw,1.375rem)] leading-snug">{t("intro")}</p>
          <Film />
        </div>
      </section>

      <section id="projets" aria-label={t("projects")} className="container-x">
        <Vie />
        <InView as="ul" className="grid gap-4 md:grid-cols-12 md:gap-5">
          {REAL_PROJECTS.map((projet) => (
            <li key={projet.slug} data-suit className={`rv ${LARGES.has(projet.slug) ? "md:col-span-7" : "md:col-span-5"}`}>
              <Link href={`/realisations/${projet.slug}`} className="carte group block overflow-hidden rounded-[26px] border-2 border-encre/10 transition-colors duration-300 hover:border-rouge [&.joue]:border-rouge">
                <div aria-hidden="true" className={`relative overflow-hidden bg-[#f1f1f1] md:h-[clamp(290px,27vw,400px)] ${LARGES.has(projet.slug) ? "h-[calc(50vw+4px)]" : "h-[270px]"}`}>
                  <Visuel slug={projet.slug} mots={mots} />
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
          <li className="rv md:col-span-5">
            <Bientot>
              <p className="text-[clamp(3.25rem,6.4vw,6rem)] font-bold leading-none tracking-[-0.03em]">{t("soon")}</p>
              <p className="mt-3 max-w-[34ch] text-[clamp(1.0625rem,1.6vw,1.375rem)] text-papier/85 md:mt-4">
                {t("soonText")} {t("soonHint")}
              </p>
            </Bientot>
          </li>
        </InView>
      </section>

      <section className="container-x flex flex-col gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-28">
        <h2 className="max-w-[18ch] text-balance text-[clamp(2rem,4.2vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.025em]">{t("clientTitle")}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/services" className="btn-encre">
            {t("clientServices")}
          </Link>
          <Link href="/contact#projet" className="btn-line">
            {t("clientContact")}
          </Link>
        </div>
      </section>
    </div>
  );
}
