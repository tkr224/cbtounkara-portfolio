import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { BOOT_SCRIPT } from "@/lib/boot";
import { BRAND_NAME, EMAIL, FOUNDER, GITHUB_LINK, INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";

// Police auto-hébergée (la build ne dépend pas de Google Fonts) : Outfit,
// ronde et géométrique comme le nom « Tounkara » du logo.
const outfit = localFont({
  src: "../fonts/Outfit-Variable.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
});

// Écriture manuscrite, seulement pour la page de cahier du voyage.
const caveat = localFont({
  src: "../fonts/Caveat-600.woff2",
  weight: "600",
  variable: "--font-main",
  display: "swap",
  preload: false,
});

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale: requested } = await params;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("homeTitle"), template: `%s · ${BRAND_NAME}` },
    description: t("homeDescription"),
    applicationName: BRAND_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    // Les adresses de test ne doivent jamais apparaître dans Google.
    robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  const studioJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    email: `mailto:${EMAIL}`,
    founder: { "@type": "Person", name: FOUNDER },
    sameAs: [GITHUB_LINK],
  };

  return (
    <html lang={locale} className={`${outfit.variable} ${caveat.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(studioJsonLd) }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <NextIntlClientProvider>
          <MotionProvider>
            <a href="#main" className="skip-link">
              {t("skipToContent")}
            </a>
            <Nav locale={locale as Locale} />
            <main id="main" className="pt-[var(--nav-h)]">
              {children}
            </main>
            <Footer locale={locale as Locale} />
            <PageTransition />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
