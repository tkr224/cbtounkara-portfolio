import type { routing } from "@/i18n/routing";
import type messages from "./messages/fr.json";

// Clés de traduction vérifiées à la compilation (messages/fr.json fait foi).
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
