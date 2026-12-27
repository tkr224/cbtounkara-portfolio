import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="theme-dark flex min-h-[calc(100svh-var(--nav-h))] items-center bg-navy text-cloud">
      <div className="container-x py-20">
        <p className="eyebrow text-lime">{t("eyebrow")}</p>
        <h1 className="mt-6 font-display text-[clamp(3rem,12vw,10rem)] font-black uppercase leading-[0.85] tracking-[-0.035em]">
          {t("title")}
        </h1>
        <p className="mt-6 max-w-md text-[18px] text-cloud/75">{t("text")}</p>
        <Link href="/" className="btn-lime mt-10">
          {t("back")} <span aria-hidden="true" className="btn-arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
