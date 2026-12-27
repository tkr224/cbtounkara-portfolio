import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CALENDLY_LINK, EMAIL, GITHUB_LINK, NAV_ITEMS, WHATSAPP_DISPLAY, WHATSAPP_LINK } from "@/lib/site";
import { BrandName } from "./BrandName";
import { LocaleSwitch } from "./LocaleSwitch";
import { MotionToggle } from "./MotionToggle";

/**
 * Pied de page : un grand appel au contact, puis la signature empilée en très
 * grand à gauche et les colonnes d'information à droite.
 */
export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tCta = await getTranslations({ locale, namespace: "cta" });

  const contacts = [
    { label: "WhatsApp", value: WHATSAPP_DISPLAY, href: WHATSAPP_LINK, external: true },
    { label: "Calendly", value: "calendly.com/tunkaracelso", href: CALENDLY_LINK, external: true },
    { label: "GitHub", value: "github.com/tkr224", href: GITHUB_LINK, external: true },
  ];

  const linkClass = "inline-flex min-h-[40px] items-center text-cloud/75 transition-colors hover:text-lime";
  // « Design. Code. Create. » : un mot par ligne, points en lime.
  const words = tHero("signature").split(" ");

  return (
    <footer data-nav="dark" className="theme-dark bg-grain relative overflow-hidden bg-navy text-cloud">
      <div className="container-x relative pb-8 pt-16 md:pt-24">
        {/* Appel au contact. */}
        <div className="footer-cta flex flex-col gap-6 border-b border-cloud/15 pb-10 md:flex-row md:items-end md:justify-between md:pb-14">
          <p className="font-display text-[clamp(2rem,5vw,4.5rem)] font-black uppercase leading-[0.9] tracking-[-0.035em]" style={{ fontStretch: "85%" }}>
            {tCta("line1")}
          </p>
          <a
            href={`mailto:${EMAIL}`}
            className="group inline-flex items-center gap-3 break-all font-display text-[clamp(1.125rem,2.2vw,1.75rem)] font-bold tracking-[-0.01em] text-cloud transition-colors hover:text-lime"
          >
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center bg-lime text-navy transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
            {EMAIL}
          </a>
        </div>

        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12">
          {/* Signature empilée. */}
          <p
            aria-hidden="true"
            className="select-none font-display text-[clamp(3.5rem,11vw,10rem)] font-black uppercase leading-[0.82] tracking-[-0.045em] lg:col-span-6"
            style={{ fontStretch: "80%" }}
          >
            {words.map((word) => (
              <span key={word} className="block">
                {word.replace(/\.$/, "")}
                <span className="text-lime">.</span>
              </span>
            ))}
          </p>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:pt-3">
            <div className="col-span-2 sm:col-span-3">
              <BrandName className="text-[20px]" />
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cloud/70">{t("tagline")}</p>
            </div>

            <nav aria-label={t("navTitle")}>
              <h2 className="eyebrow text-cloud/65">{t("navTitle")}</h2>
              <ul className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {tNav(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="eyebrow text-cloud/65">{t("contactTitle")}</h2>
              <ul className="mt-4 space-y-1">
                {contacts.map((contact) => (
                  <li key={contact.label}>
                    <a href={contact.href} target="_blank" rel="noopener noreferrer" className={`${linkClass} gap-2 break-all text-[15px]`}>
                      <span className="sr-only">{contact.label} : </span>
                      {contact.value}
                      <span aria-hidden="true" className="text-[12px]">
                        ↗
                      </span>
                      <span className="sr-only">({tCommon("newTab")})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="eyebrow text-cloud/65">{t("settingsTitle")}</h2>
              <div className="mt-3 flex flex-col items-start gap-1">
                <LocaleSwitch />
                <MotionToggle />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cloud/10 pt-6 text-[13px] text-cloud/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Celso Tounkara®. {t("rights")}
          </p>
          <a href="#main" data-no-transition className="eyebrow inline-flex min-h-[40px] items-center gap-2 hover:text-lime">
            {t("backToTop")} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
