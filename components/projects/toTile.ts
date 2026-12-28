import type { Locale } from "@/i18n/routing";
import { confirmed, type Film, type Project } from "@/data/projects";

export type TileData = {
  slug: string;
  name: string;
  domain: string;
  summary: string;
  cover: string | null;
  film?: Film;
  portrait?: Film & { cover: string };
  /** Autre capture, pour les petits cadres. */
  detail?: string | null;
  stack: string[];
  kindLabel: string;
  isDemo: boolean;
};

/** Données sérialisables d'une carte de projet, dans la langue de la page. */
export function toTile(project: Project, locale: Locale, kindLabel: string): TileData {
  return {
    slug: project.slug,
    name: project.name,
    domain: project.domain[locale],
    summary: project.summary[locale],
    cover: project.cover,
    film: project.film,
    portrait: project.portrait,
    detail: project.gallery[0] ?? null,
    stack: confirmed(project.stack) ?? [],
    kindLabel,
    isDemo: project.kind === "demo",
  };
}
