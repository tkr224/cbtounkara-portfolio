"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NAV_ITEMS } from "@/lib/site";
import { lockScroll } from "@/lib/scroll";
import { BrandName } from "./BrandName";
import { LocaleSwitch } from "./LocaleSwitch";
import { MotionToggle } from "./MotionToggle";

const index = (i: number) => String(i + 1).padStart(2, "0");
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
  const current = Math.max(0, NAV_ITEMS.findIndex((item) => isActive(item.href)));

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
      className={`${dark ? "theme-dark bg-navy text-cloud border-cloud/10" : "bg-cloud text-navy border-navy/10"} fixed inset-x-0 top-0 z-50 h-nav border-b transition-colors duration-500`}
    >
      <div className="container-x flex h-full items-center justify-between gap-6">
        <Link href="/" aria-label={t("homeLink")} className="-my-2 py-2">
          <BrandName data-logo className="nav-logo text-[15px] sm:text-[17px]" />
        </Link>

        {/* Ordinateur : liens visibles, page en cours soulignée. */}
        <nav aria-label={t("label")} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item, i) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`eyebrow relative inline-flex min-h-[44px] items-center gap-2 transition-colors ${
                      active ? (dark ? "text-lime" : "text-navy") : dark ? "text-cloud/70 hover:text-cloud" : "text-navy/70 hover:text-navy"
                    }`}
                  >
                    <span aria-hidden="true" className={active ? "" : dark ? "text-cloud/65" : "text-navy/65"}>
                      {index(i)}
                    </span>
                    {t(item.key)}
                    {/* Repère de la page en cours (lime sur fond sombre, navy sur fond clair). */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-2 h-[2px] origin-left transition-transform duration-500 ease-out ${
                        dark ? "bg-lime" : "bg-navy"
                      } ${active ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile : numéro de la page en cours. */}
        <p aria-hidden="true" className={`eyebrow lg:hidden ${dark ? "text-cloud/70" : "text-navy/70"}`}>
          ({index(current)}/{index(NAV_ITEMS.length - 1)}) <span className="hidden sm:inline">{t(NAV_ITEMS[current].key)}</span>
        </p>

        <div className="flex items-center gap-3 sm:gap-5">
          <LocaleSwitch tone={tone} className="hidden lg:block" />
          <MotionToggle tone={tone} variant="compact" className="hidden lg:inline-flex" />
          <Link href="/contact" className="btn-lime hidden min-h-[40px] whitespace-nowrap px-4 text-[12px] xl:inline-flex">
            {t("cta")} <span aria-hidden="true" className="btn-arrow">→</span>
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
                className={`absolute left-0 h-[2px] w-full transition-transform duration-300 ease-out ${dark ? "bg-cloud" : "bg-navy"} ${
                  open ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-[2px] transition-[transform,width] duration-300 ease-out ${dark ? "bg-cloud" : "bg-navy"} ${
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
        className={`theme-dark fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto bg-navy text-cloud transition-[clip-path,visibility] duration-500 ease-expo lg:hidden ${
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="container-x flex min-h-full flex-col justify-between gap-10 py-8">
          <nav aria-label={t("label")}>
            <ul>
              {NAV_ITEMS.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-cloud/10">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-baseline gap-4 py-4 font-display text-[clamp(1.875rem,8.6vw,3.5rem)] font-extrabold uppercase leading-none tracking-[-0.02em] transition-[transform,opacity,color] duration-700 ease-out ${
                        open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                      } ${active ? "text-lime" : "text-cloud"}`}
                      style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                    >
                      <span aria-hidden="true" className="eyebrow text-cloud/65">
                        {index(i)}
                      </span>
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-6">
            <Link href="/contact" className="btn-lime w-full">
              {t("cta")} <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cloud/10 pt-4">
              <LocaleSwitch />
              <MotionToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
