import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { CALENDLY_LINK, EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK } from "@/lib/site";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";
import { ContactForm } from "@/components/contact/ContactForm";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    path: "/contact",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogAlt: tMeta("ogAlt"),
  });
}

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

/**
 * Contact : composition en deux temps sur fond navy. À gauche, le titre et les
 * trois moyens directs en grandes lignes ; à droite, le formulaire sur un
 * panneau blanc qui déborde. Puis la fin marquante.
 */
export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contact" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const channels = [
    { key: "whatsapp", label: "WhatsApp", value: WHATSAPP_DISPLAY, action: t("channels.whatsapp.action"), title: t("channels.whatsapp.title"), href: WHATSAPP_LINK, external: true },
    { key: "email", label: "E-mail", value: EMAIL, action: t("channels.email.action"), title: t("channels.email.title"), href: `mailto:${EMAIL}`, external: false },
    { key: "calendly", label: "Calendly", value: t("channels.calendly.title"), action: t("channels.calendly.action"), title: t("channels.calendly.text"), href: CALENDLY_LINK, external: true },
  ];

  return (
    <>
      <section data-nav="dark" aria-labelledby="contact-title" className="theme-dark bg-grain relative z-10 bg-navy text-cloud">
        {/* Grand anneau lime en contour, à moitié hors de l'écran. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute -right-[48vw] -top-[34vw] aspect-square w-[80vw] rounded-full border-2 border-lime/70 md:-right-[18vw] md:-top-[14vw] md:w-[56vw]" />
        </span>

        <div className="container-x relative grid gap-14 pb-16 pt-14 md:pb-24 md:pt-20 lg:grid-cols-12 lg:gap-10">
          {/* Gauche : titre, intro, moyens directs. */}
          <div className="lg:col-span-6">
            <p className="hero-fade eyebrow flex items-center gap-3 text-cloud/70" style={delay(-0.3)}>
              <span aria-hidden="true" className="block h-2.5 w-2.5 bg-lime" />
              {t("eyebrow")}
            </p>
            <h1
              id="contact-title"
              className="mt-8 font-display text-[clamp(2.5rem,12.5vw,5.5rem)] font-black uppercase leading-[0.84] tracking-[-0.045em] lg:text-[min(6.4vw,7.5rem)]"
              style={{ fontStretch: "80%" }}
            >
              <SplitText text={t("title").replace(/\.$/, "")} after={<span className="text-lime">.</span>} onLoad />
            </h1>
            <p className="hero-fade mt-8 max-w-md text-[clamp(1.0625rem,1.5vw,1.3rem)] leading-snug text-cloud/85" style={delay(-0.1)}>
              {t("intro")}
            </p>

            <h2 className="sr-only">{t("channelsTitle")}</h2>
            <ul className="hero-fade mt-12 border-t-2 border-cloud" style={delay(0)}>
              {channels.map((c) => (
                <li key={c.key} className="border-b border-cloud/20">
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-5 transition-colors hover:text-lime md:grid-cols-[8rem_1fr_auto] md:py-6"
                  >
                    <span className="eyebrow col-span-2 text-cloud/70 group-hover:text-lime md:col-span-1">{c.label}</span>
                    <span className="min-w-0">
                      <span className="block break-words font-display text-[clamp(1.2rem,2.2vw,1.85rem)] font-bold leading-tight tracking-[-0.01em]">{c.value}</span>
                      <span className="mt-1 block text-[14px] text-cloud/70">
                        {c.title} — {c.action}
                      </span>
                    </span>
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center border border-cloud/30 transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-navy">
                      {c.external ? "↗" : "→"}
                    </span>
                    {c.external && <span className="sr-only">({tCommon("newTab")})</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Droite : le formulaire sur un panneau blanc. */}
          <div className="lg:col-span-6 lg:pt-24">
            <div data-nav="light" className="hero-fade relative bg-cloud p-6 text-navy shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] sm:p-9 lg:-mb-40 lg:p-12" style={delay(0.1)}>
              <p className="eyebrow text-navy/70">(02) — {t("eyebrow")}</p>
              <h2 id="form-title" className="mt-4 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-black uppercase leading-[0.9] tracking-[-0.035em]" style={{ fontStretch: "85%" }}>
                {t("form.title")}
              </h2>
              <p className="mb-9 mt-3 text-[16px] leading-relaxed text-navy/75">{t("form.intro")}</p>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Fin marquante : bandeau qui défile et grand « À très vite ». */}
      <section data-nav="dark" aria-labelledby="closing-title" className="page-closing theme-dark relative overflow-hidden bg-navy pb-16 text-cloud md:pb-24 lg:pt-40">
        <div aria-hidden="true" className="overflow-hidden bg-lime py-5 text-navy">
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="flex items-center font-display text-[clamp(1.75rem,4vw,3.5rem)] font-black uppercase tracking-[-0.02em]" style={{ fontStretch: "85%" }}>
                    <span className="px-8">{t("closing.marquee")}</span>
                    <span className="block h-3 w-3 bg-navy" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <InView as="div" className="container-x pt-20 md:pt-28">
          <h2
            id="closing-title"
            className="font-display text-[clamp(3.25rem,15vw,15rem)] font-black uppercase leading-[0.82] tracking-[-0.045em]"
            style={{ fontStretch: "80%" }}
          >
            <SplitText text={t("closing.title")} />
          </h2>
          <a
            href={`mailto:${EMAIL}`}
            className="rv mt-10 inline-block break-all font-display text-[clamp(1.25rem,3vw,2.5rem)] font-bold tracking-[-0.02em] text-cloud underline decoration-lime decoration-2 underline-offset-[0.25em] transition-colors hover:text-lime"
            style={delay(0.3)}
          >
            {EMAIL}
          </a>
        </InView>
      </section>
    </>
  );
}
