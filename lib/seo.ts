import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { BRAND_NAME } from "@/lib/site";

/** Image de partage (1200 × 630), une par langue, dans public/og/. */
const ogImage = (locale: Locale) => ({ url: `/og/${locale}.png`, width: 1200, height: 630 });

/** Chemin public d'une page dans une langue : /realisations ou /en/realisations. */
export function localizedPath(locale: Locale, path: string): string {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Variantes de langue d'une page, pour hreflang et le sitemap. */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, localizedPath(locale, path)])),
    "x-default": localizedPath(routing.defaultLocale, path),
  };
}

type PageMeta = {
  locale: Locale;
  /** Chemin sans préfixe de langue, ex. « /realisations ». */
  path: string;
  title: string;
  description: string;
  ogAlt: string;
  /** Titre complet sans le gabarit « · Celso Tounkara® » (accueil). */
  absoluteTitle?: boolean;
};

/** Métadonnées d'une page : titre, description, canonical, hreflang, Open Graph. */
export function buildMetadata({ locale, path, title, description, ogAlt, absoluteTitle }: PageMeta): Metadata {
  const url = localizedPath(locale, path);
  const fullTitle = absoluteTitle ? title : `${title} · ${BRAND_NAME}`;
  const image = { ...ogImage(locale), alt: ogAlt };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      alternateLocale: locale === "fr" ? ["en_US"] : ["fr_FR"],
      siteName: BRAND_NAME,
      url,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}
