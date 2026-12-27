import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { DEMOS, PROJECTS, REAL_PROJECTS } from "@/data/projects";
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

  const labels = {
    eyebrow: t("eyebrow"),
    title: t("title"),
    intro: t("intro"),
    countText: t("count", { count: PROJECTS.length }),
    filterLabel: t("filterLabel"),
    all: t("all"),
    projects: t("projects"),
    demos: t("demos"),
    projectsTitle: t("projectsTitle"),
    projectsIntro: t("projectsIntro"),
    demosTitle: t("demosTitle"),
    demosIntro: t("demosIntro"),
    colProject: t("colProject"),
    colDomain: t("colDomain"),
    chapter: { view: tf("view"), open: tf("open"), placeholder: tf("placeholder"), stack: tf("stack"), chapter: t.raw("chapter") as string },
  };

  return (
    <>
      <WorkBrowser
        projects={REAL_PROJECTS.map((p) => ({ ...toTile(p, locale, tf("project")), slogan: p.slogan?.[locale] }))}
        demos={DEMOS.map((p) => toTile(p, locale, tf("demo")))}
        labels={labels}
      />

      <HomeCta locale={locale} index={3} />
    </>
  );
}
