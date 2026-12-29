"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { GROUPES } from "./choix";

export type Besoin = (typeof GROUPES)[number]["choix"][number];
export type Reponses = { besoins: Besoin[]; style: string; mouvement: string; pages: string };

/** Ceux qui se posent sur le site au lieu d'ajouter une partie. */
const POSES = new Set<Besoin>(["whatsapp", "languages", "accounts", "install", "notifications", "dark", "ai"]);
const LIENS: Record<string, number> = { one: 0, few: 3, many: 4, more: 5 };

const l = (w: string, c = "") => <i className={`ap-l ${c}`} style={{ width: w }} />;
const qr = Array.from({ length: 49 }, (_, i) => (i * 37 + (i % 5) * 11) % 7 < 3 || [0, 1, 7, 8, 5, 6, 12, 13, 35, 36, 42, 43].includes(i));

/**
 * Le mini-site : il se dessine pendant que le visiteur coche. Ce n'est qu'un
 * croquis : des formes, pas de faux avis ni de faux chiffres.
 */
export function Apercu({ besoins, style, mouvement, pages }: Reponses) {
  const t = useTranslations("contact.form");
  const page = useRef<HTMLDivElement>(null);
  const avant = useRef<Besoin[]>([]);
  const a = (b: Besoin) => besoins.includes(b);

  // Le mini-site se place sur ce qu'on vient d'ajouter.
  useEffect(() => {
    const neuf = besoins.find((b) => !avant.current.includes(b));
    avant.current = besoins;
    const p = page.current;
    if (!p || !neuf) return;
    const bloc = p.querySelector<HTMLElement>(`[data-b="${neuf}"]`);
    p.scrollTo({ top: bloc ? bloc.offsetTop - (p.clientHeight - bloc.offsetHeight) / 2 : 0, behavior: document.documentElement.dataset.motion === "reduced" ? "auto" : "smooth" });
  }, [besoins]);

  // Les animations se voient dès qu'on les choisit : retour en haut, là où elles se jouent.
  useEffect(() => {
    if (mouvement || style) page.current?.scrollTo({ top: 0 });
  }, [mouvement, style]);

  const dessin: Partial<Record<Besoin, React.ReactNode>> = {
    photos: <div className="ap-g3">{[0, 1, 2].map((i) => <i key={i} className={`ap-img ap-i${i}`} />)}</div>,
    before: (
      <div className="ap-avant">
        <i />
        <b />
      </div>
    ),
    reviews: <div className="ap-g2">{[0, 1].map((i) => <div key={i} className="ap-c"><span className="ap-et">★★★★★</span>{l("90%")}{l("60%")}</div>)}</div>,
    services: <div className="ap-c">{["46%", "62%", "38%"].map((w) => <div key={w} className="ap-r">{l(w)}{l("14%", "ap-a")}</div>)}</div>,
    team: <div className="ap-g3">{[0, 1, 2].map((i) => <div key={i} className="ap-eq"><i className={`ap-i${i}`} />{l("60%")}</div>)}</div>,
    video: <div className="ap-img ap-i1 ap-video"><b /></div>,
    news: <div className="ap-g2">{[2, 0].map((i) => <div key={i} className="ap-c"><i className={`ap-img ap-i${i}`} />{l("80%", "ap-n")}{l("55%")}</div>)}</div>,
    faq: <div className="ap-c">{["70%", "52%", "64%"].map((w) => <div key={w} className="ap-r">{l(w)}<span>+</span></div>)}</div>,
    form: <div className="ap-c"><i className="ap-ch" /><i className="ap-ch" /><span className="ap-bt">{t("ex.send")}</span></div>,
    quote: <div className="ap-g2 ap-mid"><div>{l("80%", "ap-n")}{l("60%")}</div><span className="ap-bt">{t("ex.send")}</span></div>,
    appointment: (
      <div className="ap-c">
        <div className="ap-cal">{Array.from({ length: 14 }, (_, i) => <i key={i} data-ici={i === 9 || undefined} />)}</div>
        <span className="ap-bt">{t("ex.book")}</span>
      </div>
    ),
    map: <div className="ap-carte"><i /></div>,
    social: <div className="ap-ro">{[0, 1, 2, 3].map((i) => <i key={i} />)}</div>,
    newsletter: <div className="ap-r"><i className="ap-ch" /><span className="ap-bt">{t("ex.send")}</span></div>,
    catalogue: <div className="ap-g3">{[1, 2, 0].map((i) => <div key={i}><i className={`ap-img ap-i${i}`} />{l("70%", "ap-n")}{l("34%", "ap-a")}</div>)}</div>,
    payment: <div className="ap-cb"><i /><b /></div>,
    delivery: <div className="ap-liv"><i /><i /><i /></div>,
    promo: <div className="ap-promo">{l("44%", "ap-n")}<span>- %</span></div>,
    tickets: <div className="ap-g2 ap-mid ap-c"><div>{l("85%", "ap-n")}{l("60%")}{l("40%", "ap-a")}</div><div className="ap-qr">{qr.map((q, i) => <i key={i} data-on={q || undefined} />)}</div></div>,
    subscription: <div className="ap-g2">{[0, 1].map((i) => <div key={i} className={`ap-c ${i ? "ap-plus" : ""}`}>{l("50%", "ap-n")}{l("80%")}{l("70%")}</div>)}</div>,
    admin: <div className="ap-c ap-graph">{[38, 62, 48, 80, 58, 94].map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div>,
  };
  const parties = GROUPES.flatMap((g) => g.choix as readonly Besoin[]).filter((b) => a(b) && !POSES.has(b));
  // Rien de coché : une galerie, pour que le style et les animations aient de quoi se montrer.
  if (!parties.length && (style || mouvement)) parties.push("photos");

  return (
    <div className="apercu">
      <p className="mb-2 flex items-baseline justify-between gap-3 text-[15px]">
        <b className="font-semibold">{t("ex.preview")}</b>
        <span className="text-encre/65">{t("ex.previewHint")}</span>
      </p>
      <div aria-hidden="true" className="ap" data-style={a("dark") ? "dark" : style || "simple"} data-mouv={mouvement || "soft"}>
        <div ref={page} className="ap-page">
          <div className="ap-nav">
            {a("install") ? <i className="ap-app" /> : <i className="ap-logo" />}
            <span className="ap-menu">{Array.from({ length: LIENS[pages] ?? 2 }, (_, i) => <i key={i} />)}</span>
            {a("languages") && <em>FR / EN</em>}
            {a("accounts") && <i className="ap-moi" />}
          </div>
          <div className="ap-hero">
            <strong>{t("ex.yourSite")}</strong>
            {l("62%")}
            <span className="ap-bt">{t(a("catalogue") || a("payment") ? "ex.buy" : a("appointment") ? "ex.book" : "ex.contact")}</span>
          </div>
          {parties.map((b) => (
            <section key={b} data-b={b}>
              <h6>{t(`needs.${b}`)}</h6>
              {dessin[b]}
            </section>
          ))}
          <div className="ap-pied">{l("30%")}</div>
        </div>
        {a("notifications") && (
          <div className="ap-notif">
            <i />
            <div>
              {l("70%", "ap-n")}
              {l("90%")}
            </div>
          </div>
        )}
        <div className="ap-coin">
          {a("ai") && <span className="ap-ia">?</span>}
          {a("whatsapp") && (
            <span className="ap-wa">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M4 20l1.3-4A8 8 0 1 1 8.4 19Z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
