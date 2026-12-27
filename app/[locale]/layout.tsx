import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { BOOT_SCRIPT } from "@/lib/boot";
import { BRAND_NAME, EMAIL, GITHUB_LINK, SITE_NAME, SITE_URL } from "@/lib/site";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Intro } from "@/components/motion/Intro";
import { Cursor } from "@/components/motion/Cursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";

// Polices auto-hébergées (la build ne dépend pas de Google Fonts).
// Figtree : texte courant. Archivo : titres, avec ses axes graisse et largeur.
const figtree = localFont({
  src: "../fonts/Figtree-Variable.woff2",
  weight: "400 800",
  variable: "--font-figtree",
  display: "swap",
});

const archivo = localFont({
  src: "../fonts/Archivo-Variable.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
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
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#102C40",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/celso.jpg`,
    jobTitle: "Digital Creator",
    email: `mailto:${EMAIL}`,
    address: { "@type": "PostalAddress", addressLocality: "Conakry", addressCountry: "GN" },
    sameAs: [GITHUB_LINK],
  };

  return (
    <html lang={locale} className={`${figtree.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <NextIntlClientProvider>
          <MotionProvider>
            <Intro />
            <a href="#main" className="skip-link">
              {t("skipToContent")}
            </a>
            <Nav locale={locale as Locale} />
            <main id="main" className="pt-[var(--nav-h)]">
              {children}
            </main>
            <Footer locale={locale as Locale} />
            <PageTransition />
            <Cursor />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
