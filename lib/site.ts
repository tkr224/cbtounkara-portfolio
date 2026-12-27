// Coordonnées du site, centralisées ici pour être modifiées facilement.
// Projets : data/projects.ts. Services et tarifs : data/services.ts.

export const SITE_URL = "https://cbtounkara.online";
export const SITE_NAME = "Celso Tounkara";
export const BRAND_NAME = "Celso Tounkara®";

export const CALENDLY_LINK = "https://calendly.com/tunkaracelso/30min";
export const WHATSAPP_LINK = "https://wa.me/244973238188";
export const WHATSAPP_DISPLAY = "+244 973 238 188";
export const EMAIL = "tunkaracelso@gmail.com";
export const GITHUB_LINK = "https://github.com/tkr224";

/** Pages du menu. Les libellés viennent de messages/*.json (clé nav.*). */
export const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/realisations", key: "work" },
  { href: "/services", key: "services" },
  { href: "/contact", key: "contact" },
] as const;
