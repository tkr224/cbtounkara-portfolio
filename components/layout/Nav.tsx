"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NAV_ITEMS } from "@/lib/site";
import { lockScroll } from "@/lib/scroll";
import { LocaleSwitch } from "./LocaleSwitch";
import { Logo } from "./Logo";
import { MotionToggle } from "./MotionToggle";
import { PointsMenu } from "./PointsMenu";

export type Tone = "dark" | "light";

/**
 * Teinte de la section qui passe sous la barre : chaque section porte
 * `data-nav="dark"` ou `data-nav="light"`. Vérifié au défilement, une fois
 * par image au plus.
 */
function useToneUnderBar(pathname: string): Tone {
  const [tone, setTone] = useState<Tone>("dark");

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 64;
      const el = document.elementFromPoint(window.innerWidth / 2, y + 2);
      const owner = el?.closest<HTMLElement>("[data-nav]");
      if (owner) setTone(owner.dataset.nav === "light" ? "light" : "dark");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    // La page arrive après le volet de transition : on relit un peu plus tard.
    const late = window.setTimeout(read, 700);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return tone;
}

export function Nav({ locale }: { locale: Locale }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const underBar = useToneUnderBar(pathname);
  const tone: Tone = open ? "dark" : underBar;
  const dark = tone === "dark";

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Referme le menu à chaque changement de page ou de langue.
  useEffect(() => setOpen(false), [pathname, locale]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  return (
    <header
      data-tone={tone}
      className={`${dark ? "theme-dark bg-encre text-papier border-papier/10" : "bg-papier text-encre border-encre/10"} entete fixed inset-x-0 top-0 z-50 h-nav border-b`}
    >
      <div className="container-x flex h-full items-center justify-between gap-6">
        <Link href="/#accueil" aria-label={t("homeLink")} className="-my-2 py-2">
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>

        {/* Ordinateur : liens visibles, page en cours soulignée. */}
        <nav aria-label={t("label")} className="hidden lg:block">
          <ul className="relative flex items-center gap-9">
            <PointsMenu page={`${locale}${pathname}`} />
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex text-[17px] font-medium min-h-[44px] items-center gap-2 transition-colors ${
                      active ? (dark ? "text-papier" : "text-encre") : dark ? "text-papier/70 hover:text-papier" : "text-encre/70 hover:text-encre"
                    }`}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>


        <div className="flex items-center gap-3 sm:gap-5">
          <LocaleSwitch tone={tone} className="hidden lg:block" />
          <MotionToggle tone={tone} variant="compact" className="hidden lg:inline-flex" />
          <Link href="/contact#projet" className="btn-rouge hidden min-h-[44px] whitespace-nowrap px-5 text-[16px] xl:inline-flex">
            {t("cta")}
          </Link>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            className="eyebrow -mr-2 flex min-h-[44px] items-center gap-3 px-2 lg:hidden"
          >
            <span aria-hidden="true">{open ? t("close") : t("menu")}</span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={`absolute left-0 h-[2px] w-full transition-transform duration-300 ease-out ${dark ? "bg-papier" : "bg-encre"} ${
                  open ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-[2px] transition-[transform,width] duration-300 ease-out ${dark ? "bg-papier" : "bg-encre"} ${
                  open ? "top-[5px] w-full -rotate-45" : "top-[10px] w-2/3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Menu mobile : plein écran sous la barre. */}
      <div
        ref={menuRef}
        id="mobile-menu"
        data-lenis-prevent
        className={`theme-dark fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto bg-encre text-papier transition-[clip-path,visibility] duration-500 ease-expo lg:hidden ${
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="container-x flex min-h-full flex-col justify-between gap-10 py-8">
          <nav aria-label={t("label")}>
            <ul>
              {NAV_ITEMS.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-papier/10">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-baseline gap-4 py-4 font-display text-[clamp(1.875rem,8.6vw,3.5rem)] font-extrabold leading-none tracking-[-0.02em] transition-[transform,opacity,color] duration-700 ease-out ${
                        open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                      } ${active ? "text-papier" : "text-papier/75"}`}
                      style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                    >
                      {t(item.key)}
                      {active && (
                        <span aria-hidden="true" className="flex gap-1.5">
                          {[0, 1, 2].map((n) => (
                            <i key={n} className="h-2.5 w-2.5 rounded-full bg-rouge" />
                          ))}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-6">
            <Link href="/contact#projet" className="btn-rouge w-full">
              {t("cta")}
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-papier/10 pt-4">
              <LocaleSwitch />
              <MotionToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
