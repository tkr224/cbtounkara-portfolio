"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/i18n/routing";

/** Mémorise la langue choisie (lu par le middleware). */
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Sélecteur FR / EN : renvoie vers la même page dans l'autre langue. */
export function LocaleSwitch({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  const t = useTranslations("locale");
  const current = useLocale() as Locale;
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex items-center">
        {LOCALES.map((locale, i) => {
          const active = locale === current;
          return (
            <li key={locale} className="flex items-center">
              {i > 0 && (
                <span aria-hidden="true" className={`px-0.5 ${dark ? "text-papier/60" : "text-encre/60"}`}>
                  /
                </span>
              )}
              <Link
                href={pathname}
                locale={locale}
                prefetch={false}
                hrefLang={locale}
                lang={locale}
                aria-current={active ? "true" : undefined}
                onClick={() => rememberLocale(locale)}
                className={`eyebrow inline-flex min-h-[44px] min-w-[36px] items-center justify-center transition-colors ${
                  active ? (dark ? "text-rouge" : "text-encre underline decoration-2 underline-offset-4") : dark ? "text-papier/65 hover:text-papier" : "text-encre/70 hover:text-encre"
                }`}
              >
                {locale.toUpperCase()}
                {/* Nom complet pour les lecteurs d'écran ; le texte visible reste dans le nom accessible. */}
                <span className="sr-only"> ({t(locale)})</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
