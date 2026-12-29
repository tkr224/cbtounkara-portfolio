/** Les réponses proposées dans le formulaire. Les libellés sont dans messages/*.json (contact.form). */
export const TYPES = ["showcase", "shop", "landing", "portfolio", "food", "booking", "event", "blog", "charity", "app", "platform", "redesign", "unknown"] as const;
export const GROUPES = [
  { cle: "show", choix: ["photos", "before", "reviews", "services", "team", "video", "news", "faq"] },
  { cle: "reach", choix: ["whatsapp", "form", "quote", "appointment", "map", "social", "newsletter"] },
  { cle: "sell", choix: ["catalogue", "payment", "delivery", "promo", "tickets", "subscription"] },
  { cle: "more", choix: ["accounts", "admin", "languages", "install", "notifications", "dark", "ai"] },
] as const;
export const STYLES = ["simple", "premium", "warm", "colorful", "modern", "playful", "nature", "dark", "trust"] as const;
export const MOUVEMENTS = ["none", "soft", "wow"] as const;
export const PAGES = ["one", "few", "many", "more", "unknown"] as const;
export const DEJA = ["logo", "texts", "photos", "domain", "site", "nothing"] as const;
export const EN_PLUS = ["logo", "texts", "photos", "seo", "gmaps", "care"] as const;
export const DELAIS = ["asap", "month", "quarter", "relaxed"] as const;
