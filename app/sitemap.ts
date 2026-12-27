import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { languageAlternates, localizedPath } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { PROJECTS } from "@/data/projects";

const ROUTES = ["/", "/realisations", "/services", "/contact", ...PROJECTS.map((p) => `/realisations/${p.slug}`)];

const absolute = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((route) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(route)).map(([lang, path]) => [lang, absolute(path)]),
    );
    return routing.locales.map((locale) => ({
      url: absolute(localizedPath(locale, route)),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: route === "/" ? 1 : route.split("/").length > 2 ? 0.6 : 0.8,
      alternates: { languages },
    }));
  });
}
