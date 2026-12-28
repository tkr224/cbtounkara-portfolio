import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };
const PARTIES = ["who", "form", "browser", "links", "hosting", "rights"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({ locale, path: "/confidentialite", title: t("title"), description: t("intro"), ogAlt: tMeta("ogAlt") });
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacy" });

  return (
    <article data-nav="light" className="container-x bg-papier pb-24 pt-14 text-encre md:pt-20">
      <h1 className="text-[clamp(2.5rem,6vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-6 max-w-[60ch] text-[clamp(1.125rem,1.6vw,1.375rem)] leading-snug">{t("intro")}</p>
      <div className="mt-14 max-w-[68ch] space-y-10">
        {PARTIES.map((k) => (
          <section key={k}>
            <h2 className="text-[26px] font-semibold leading-tight">{t(`${k}.title`)}</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-encre/80">{t(`${k}.text`, { email: EMAIL })}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
