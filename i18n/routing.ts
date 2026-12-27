import { defineRouting } from "next-intl/routing";

export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Cookie posé par le sélecteur de langue pour mémoriser le choix du visiteur. */
export const LOCALE_COOKIE = "ct-locale";

/**
 * Français à la racine (/realisations), anglais préfixé (/en/realisations).
 * Pas de détection automatique : le français est la langue par défaut et seul
 * le choix explicite du visiteur (cookie) le redirige vers l'anglais.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "fr",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
});
