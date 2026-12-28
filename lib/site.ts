// Coordonnées du site, centralisées ici pour être modifiées facilement.
// Projets : data/projects.ts. Services et tarifs : data/services.ts.

export const SITE_URL = "https://cbtounkara.online";
export const SITE_NAME = "CB Tounkara";
export const BRAND_NAME = SITE_NAME;
export const FOUNDER = "Celso Bacire Tounkara";

export const CALENDLY_LINK = "https://calendly.com/tunkaracelso/30min";
export const WHATSAPP_LINK = "https://wa.me/244973238188";
export const WHATSAPP_DISPLAY = "+244 973 238 188";
export const EMAIL = "tunkaracelso@gmail.com";
export const GITHUB_LINK = "https://github.com/tkr224";

/** Pages du menu. Les libellés viennent de messages/*.json (clé nav.*). */
export const NAV_ITEMS = [
  { href: "/realisations", key: "work" },
  { href: "/services", key: "services" },
  { href: "/contact", key: "contact" },
] as const;

/** Vrai seulement sur le site officiel (les aperçus Vercel restent cachés des moteurs). */
export const INDEXABLE = process.env.VERCEL_ENV === undefined || process.env.VERCEL_ENV === "production";
