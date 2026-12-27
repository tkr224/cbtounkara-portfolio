import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, routing } from "./i18n/routing";

const intl = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const prefixed = routing.locales.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));

  // Le visiteur a choisi l'anglais : une URL française sans préfixe le ramène
  // vers la version anglaise. Les robots (sans cookie) voient le français.
  if (!prefixed && request.cookies.get(LOCALE_COOKIE)?.value === "en") {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  return intl(request);
}

export const config = {
  // Tout sauf les fichiers (images, sitemap.xml, robots.txt…) et les routes internes.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
