import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { REAL_PROJECTS } from "@/data/projects";
import { WorkBrowser } from "@/components/projects/WorkBrowser";
import { toTile } from "@/components/projects/toTile";
import { HomeCta } from "@/components/home/HomeCta";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "work" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    path: "/realisations",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogAlt: tMeta("ogAlt"),
  });
}

export default async function WorkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "work" });
  const tf = await getTranslations({ locale, namespace: "featured" });

  return (
    <>
      <WorkBrowser
        projects={REAL_PROJECTS.map((p) => ({ ...toTile(p, locale, tf("project")), slogan: p.slogan?.[locale] }))}
        labels={{
          title: t("title"),
          intro: t("intro"),
          chapter: { view: tf("view"), open: tf("open"), placeholder: tf("placeholder"), stack: tf("stack") },
        }}
      />
      <HomeCta locale={locale} />
    </>
  );
}
