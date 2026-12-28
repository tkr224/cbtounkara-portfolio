import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { CALENDLY_LINK, EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK } from "@/lib/site";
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
 * Contact : composition en deux temps sur fond encre. À gauche, le titre et les
 * trois moyens directs en grandes lignes ; à droite, le formulaire sur un
 * panneau blanc.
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
      <section data-nav="dark" aria-labelledby="contact-title" className="theme-dark relative z-10 bg-encre text-papier">
        <div className="container-x relative grid gap-14 pb-16 pt-14 md:pb-24 md:pt-20 lg:grid-cols-12 lg:gap-10">
          {/* Gauche : titre, intro, moyens directs. */}
          <div className="lg:col-span-6">
            <p className="hero-fade eyebrow flex items-center gap-3 text-papier/70" style={delay(-0.3)}>
              {t("eyebrow")}
            </p>
            <h1
              id="contact-title"
              className="mt-8 font-display text-[clamp(2.5rem,12.5vw,5.5rem)] font-bold leading-[1] tracking-[-0.03em] lg:text-[min(6.4vw,7.5rem)]"
             
            >
              <SplitText text={t("title").replace(/\.$/, "")} after={<span>.</span>} onLoad />
            </h1>
            <p className="hero-fade mt-8 max-w-md text-[clamp(1.0625rem,1.5vw,1.3rem)] leading-snug text-papier/85" style={delay(-0.1)}>
              {t("intro")}
            </p>

            <h2 className="sr-only">{t("channelsTitle")}</h2>
            <ul className="hero-fade mt-12 border-t-2 border-papier" style={delay(0)}>
              {channels.map((c) => (
                <li key={c.key} className="border-b border-papier/20">
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-5 transition-colors hover:text-papier/80 md:grid-cols-[8rem_1fr_auto] md:py-6"
                  >
                    <span className="eyebrow col-span-2 text-papier/70 group-hover:text-papier/80 md:col-span-1">{c.label}</span>
                    <span className="min-w-0">
                      <span className="block break-words font-display text-[clamp(1.2rem,2.2vw,1.85rem)] font-bold leading-tight tracking-[-0.01em]">{c.value}</span>
                      <span className="mt-1 block text-[14px] text-papier/70">
                        {c.title}
                      </span>
                    </span>
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center border border-papier/30 transition-colors group-hover:border-rouge group-hover:bg-rouge group-hover:text-papier">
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
            <div data-nav="light" className="hero-fade relative rounded-[26px] bg-papier p-6 text-encre shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] sm:p-9 lg:p-12" style={delay(0.1)}>
              <p className="eyebrow text-encre/70">{t("eyebrow")}</p>
              <h2 id="form-title" className="mt-4 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">
                {t("form.title")}
              </h2>
              <p className="mb-9 mt-3 text-[16px] leading-relaxed text-encre/75">{t("form.intro")}</p>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
