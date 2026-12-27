import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Liens et hooks de navigation qui conservent la langue courante. */
export const { Link, usePathname, useRouter, getPathname } = createNavigation(routing);
