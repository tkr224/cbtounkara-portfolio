import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CALENDLY_LINK, EMAIL, FOUNDER, GITHUB_LINK, NAV_ITEMS, SITE_NAME, WHATSAPP_LINK } from "@/lib/site";
import { Trois } from "@/components/motion/Trois";
import { LocaleSwitch } from "./LocaleSwitch";
import { Logo } from "./Logo";
import { MotionToggle } from "./MotionToggle";

/** Pied de page : le logo, qui l'a fondé, et les liens utiles. */
export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const lien = "inline-flex min-h-[44px] items-center text-[17px] text-papier/85 underline-offset-4 transition-colors hover:text-papier hover:underline";
  const contacts = [
    { label: "WhatsApp", href: WHATSAPP_LINK },
    { label: "E-mail", href: `mailto:${EMAIL}` },
    { label: "Calendly", href: CALENDLY_LINK },
    { label: "GitHub", href: GITHUB_LINK },
  ];

  return (
    <footer data-nav="dark" className="theme-dark relative bg-encre text-papier">
      <div className="container-x pb-8 pt-16 md:pt-24">
        <div className="flex flex-col gap-14 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Logo className="h-14 w-auto md:h-20" />
            <p className="mt-6 text-[17px] text-papier/75">{t("founder", { name: FOUNDER })}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-16 md:gap-x-24">
            <nav aria-label={t("navTitle")}>
              <ul>
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={lien}>
                      {tNav(item.key)}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/confidentialite" className={lien}>
                    {t("privacy")}
                  </Link>
                </li>
              </ul>
            </nav>
            <ul aria-label={t("contactTitle")}>
              {contacts.map((c) => (
                <li key={c.label}>
                  <a href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={lien}>
                    {c.label}
                    {c.href.startsWith("http") && <span className="sr-only"> ({tCommon("newTab")})</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="relative mt-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-papier/20 pt-5 text-[15px] text-papier/75">
          {/* Les trois points, posés sur la ligne. */}
          <Trois className="trois-clair absolute bottom-full right-0 text-[34px] md:text-[42px]" />
          <p>
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <LocaleSwitch />
            <MotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
