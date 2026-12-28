"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/layout/Logo";
import { CB, NOM } from "@/lib/marque";
import { useReducedMotion } from "@/lib/motion";
import { getLenis } from "@/lib/scroll";
import { cl, io, LETTRES, mix, ou, p, SCENES, type Pieces } from "./scenes";

/** Longueur de chaque étape, en hauteurs d'écran : ouverture, six projets, fin. */
const LONGUEURS = [0.9, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 2];
const DEBUTS = LONGUEURS.map((_, i) => LONGUEURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = LONGUEURS.reduce((a, b) => a + b, 0);

const PROJETS = [
  { slug: "trouvetout224", noir: false, feuille: false },
  { slug: "passpay", noir: true, feuille: true },
  { slug: "karan", noir: false, feuille: false },
  { slug: "carnet-plus", noir: true, feuille: true },
  { slug: "pres-dici", noir: false, feuille: false },
  { slug: "doigtee", noir: true, feuille: false },
] as const;

const NOMS: Record<string, string> = {
  trouvetout224: "TrouveTout224",
  passpay: "PassPay",
  karan: "KARAN",
  "carnet-plus": "Carnet+",
  "pres-dici": "Près d’ici",
  doigtee: "Doigtée",
};

type Morceau = { e: HTMLElement; x: number; y: number; k: number };

export function Voyage() {
  const t = useTranslations("voyage");
  const reduced = useReducedMotion();
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = racine.current;
    const html = document.documentElement;
    if (!root || reduced) {
      delete html.dataset.voyage;
      return;
    }

    const $ = <T extends Element>(s: string, e: ParentNode = root) => [...e.querySelectorAll<T>(s)];
    const panneaux = $<HTMLElement>("[data-panneau]");
    const pieces: Pieces[] = panneaux.map((n) => {
      const q: Pieces = {};
      $<HTMLElement>("[data-k]", n).forEach((e) => (q[e.dataset.k!] ??= []).push(e));
      return q;
    });
    const point = $<HTMLElement>("[data-point]")[0];
    const reperes = $<HTMLElement>("[data-repere]");
    const trois = $<HTMLElement>("[data-trois]");
    const barre = $<HTMLElement>("[data-barre]")[0];
    const lo = $<SVGPathElement>("[data-lo]");
    const pp = $<SVGCircleElement>("[data-pp]");
    const to = $<SVGPathElement>("[data-to]");
    const stylo = $<SVGCircleElement>("[data-stylo]")[0];
    const marque = $<SVGGElement>("[data-marque]")[0];
    const entrer = $<HTMLElement>("[data-entrer]")[0];
    const Ll = lo.map((e) => e.getTotalLength());
    const Lt = to.map((e) => e.getTotalLength());
    const longueur = Lt.reduce((a, b) => a + b, 0);

    let W = 0;
    let H = 0;
    let petit = false;
    let boite = { x: 0, y: 0, k: 1 };
    let morceaux: Morceau[][] = [];

    const mesure = () => {
      W = root.clientWidth;
      H = window.innerHeight;
      petit = W < 900;
      const k = petit ? Math.min((W - 20) / 790, (H * 0.5) / 600) : Math.min((W * 0.55) / 800, (H * 0.74) / 600);
      boite = petit ? { x: (W - 800 * k) / 2, y: H * 0.44, k } : { x: W * 0.69 - 400 * k, y: H * 0.53 - 300 * k, k };
      root.style.setProperty("--boite", `translate(${boite.x}px,${boite.y}px) scale(${k})`);
      // Centre de chaque morceau au repos, pour la spirale.
      morceaux = panneaux.map((n) =>
        $<HTMLElement>("[data-m]", n).map((e) => {
          const avant = e.style.transform;
          e.style.transform = "none";
          const r = e.getBoundingClientRect();
          e.style.transform = avant;
          return { e, x: r.left + r.width / 2, y: r.top + r.height / 2, k: e.closest("[data-boite]") ? k : 1 };
        }),
      );
    };

    /** Spirale : chaque morceau tourne autour du point en rétrécissant, les plus proches d'abord. */
    const aspire = (i: number, a: number) => {
      const max = Math.hypot(W, H) / 2;
      for (const m of morceaux[i]) {
        const dx = m.x - W / 2;
        const dy = m.y - H / 2;
        const g = cl(a * 1.45 - 0.45 * (Math.hypot(dx, dy) / max));
        if (g <= 0) {
          m.e.style.transform = "none";
          continue;
        }
        const e = g * g * (3 - 2 * g);
        const an = e * 3.4;
        const c = Math.cos(an) * (1 - e);
        const s = Math.sin(an) * (1 - e);
        m.e.style.transform = `translate3d(${(dx * c - dy * s - dx) / m.k}px,${(dx * s + dy * c - dy) / m.k}px,0) rotate(${an}rad) scale(${1 - e})`;
      }
    };

    const place = (x: number, y: number, r: number, vx = 0, vy = 0) => {
      const v = Math.min(0.35, Math.hypot(vx, vy) / 60);
      point.style.transform = `translate3d(${x}px,${y}px,0) rotate(${Math.atan2(vy, vx)}rad) scale(${(r / 50) * (1 + v)},${(r / 50) * (1 - v * 0.5)})`;
    };

    /** La fin : les trois points se retrouvent et dessinent le logo, puis le nom. */
    const fin = (u: number) => {
      const T = -0.4 + p(u, 0.04, 0.9) * 5.2;
      const mv = io(p(T, 2.2, 2.85));
      const e = mix(petit ? 13 : 7.6, 3.75, mv);
      const mx = mix(960 - 47 * e, 185, mv);
      const my = 540 - 50 * e;
      marque.setAttribute("transform", `translate(${mx} ${my}) scale(${e})`);
      const X = [24, 50, 76];
      const r0 = ((petit ? 22 : 34) / Math.min(W / 1920, H / 1080)) / e;
      lo.forEach((q, i) => {
        const k = io(p(T, 0.98 + i * 0.05, 1.62 + i * 0.05));
        const w = io(p(T, 1.6 + i * 0.05, 1.95 + i * 0.05));
        q.setAttribute("stroke-width", String(k > 0 ? 1.6 * (1 - w) : 0));
        q.setAttribute("fill-opacity", String(w));
        q.setAttribute("stroke-dasharray", `${k * Ll[i]} 9999`);
        const g = q.getPointAtLength(Ll[i] * k);
        const v = io(p(T, 0.74 + i * 0.05, 0.98 + i * 0.05));
        const j = p(T, 0.3 + i * 0.08, 0.58 + i * 0.08);
        const en = ou(p(T, -0.35 + (i ? 0 : 0.12), 0.24));
        const x = mix(i === 2 ? 47 : [-90, -64][i], X[i], en);
        pp[i].setAttribute("cx", String(mix(x, g.x, v)));
        pp[i].setAttribute("cy", String(mix(50, g.y + 100, v) - 15 * Math.sin(j * Math.PI)));
        pp[i].setAttribute("r", String(Math.max(0, (mix(i === 2 ? r0 : 7, 7, en) - 4.4 * v) * (1 - w))));
      });
      const s = 3.68;
      const ox = 589;
      const oy = 540 + 27.2 * s - 2;
      const L = longueur * p(T, 2.75, 4.5);
      let a = 0;
      let ici: DOMPoint | null = null;
      to.forEach((q, i) => {
        const k = cl((L - a) / Lt[i]);
        q.style.visibility = k > 0 ? "inherit" : "hidden";
        q.setAttribute("stroke-dasharray", `${k * Lt[i]} 9999`);
        if (L <= a + Lt[i] && !ici) ici = q.getPointAtLength(Lt[i] * k);
        a += Lt[i];
      });
      const b = ici ?? to[to.length - 1].getPointAtLength(Lt[Lt.length - 1]);
      const g = p(T, 2.3, 2.75);
      stylo.setAttribute("cx", String(mix(mx + 70 * e, ox + b.x * s, io(g))));
      stylo.setAttribute("cy", String(mix(540, oy + b.y * s, io(g)) - 150 * Math.sin(g * Math.PI)));
      stylo.setAttribute("r", String(T < 2.3 ? 0 : 27 * cl((T - 2.3) / 0.1) * (1 - p(T, 4.5, 4.65))));
      const o = p(u, 0.84, 0.93);
      entrer.style.opacity = String(o);
      entrer.style.transform = `translate3d(0,${(1 - ou(o)) * 30}px,0)`;
      entrer.style.visibility = o > 0.05 ? "inherit" : "hidden";
    };

    let derniere: [number, number] = [0, 0];
    const dessine = (x: number) => {
      let i = DEBUTS.length - 1;
      while (i > 0 && x < DEBUTS[i]) i--;
      const u = cl((x - DEBUTS[i]) / LONGUEURS[i]);
      const noir = i >= 1 && i <= 6 && PROJETS[i - 1].noir;
      const r = petit ? 20 : 32;
      const ouvre = i ? p(u, 0, i === 7 ? 0.09 : 0.12) : 1;

      panneaux.forEach((n, k) => {
        const visible = k === i || (k === i - 1 && ouvre < 1);
        n.style.visibility = visible ? "visible" : "hidden";
        if (k === i) n.style.clipPath = ouvre < 1 ? `circle(${r * 1.25 + ou(ouvre) * Math.hypot(W, H) * 0.52}px at 50% 50%)` : "none";
        else n.style.clipPath = "none";
      });

      root.dataset.noir = noir ? "1" : "0";
      barre.style.opacity = i >= 1 && i <= 6 ? "1" : "0";
      reperes.forEach((e, k) => (e.dataset.actif = k === i - 1 ? "1" : "0"));

      if (i === 0) {
        const g = io(p(u, 0.3, 0.92));
        const e = petit ? 74 : 138;
        trois.forEach((n, k) => {
          const R = petit ? 27 : 50;
          const d = mix((k - 1) * e, k ? W * 0.5 + 200 + k * e : 0, g);
          n.style.transform = `translate3d(${W / 2 + d}px,${H / 2}px,0) scale(${(k ? R : mix(R, r, g)) / 50})`;
        });
        point.style.opacity = "0";
        return;
      }
      if (i === 7) {
        point.style.opacity = "0";
        fin(u);
        return;
      }

      const s = p(u, 0.1, 0.8);
      const a = p(u, 0.82, 0.98);
      const [bx, by] = SCENES[i - 1](s, pieces[i]);
      let X = boite.x + bx * boite.k;
      let Y = boite.y + by * boite.k;
      // Le point part du centre de l'écran, et y revient pour tout aspirer.
      const part = io(p(u, 0.06, 0.2));
      const rentre = io(p(u, 0.76, 0.85));
      X = mix(mix(W / 2, X, part), W / 2, rentre);
      Y = mix(mix(H / 2, Y, part), H / 2, rentre) - Math.sin(rentre * Math.PI) * 60;
      point.style.opacity = "1";
      // Sur fond noir le point est blanc, sauf quand il passe sur une feuille blanche.
      const surBlanc = PROJETS[i - 1].feuille && part > 0.55 && rentre < 0.5;
      point.style.background = noir && !surBlanc ? "#fff" : "#080808";
      const taille = mix(r, r * 0.8, part) * (1 - rentre) + r * rentre;
      place(X, Y, taille * (1 + 0.5 * Math.sin(a * Math.PI)), X - derniere[0], Y - derniere[1]);
      derniere = [X, Y];
      aspire(i, a);
      const texte = p(u, 0.1, 0.22);
      pieces[i].texte?.forEach((e, k) => {
        const q = ou(cl(texte * 1.5 - k * 0.2));
        e.style.opacity = String(q);
        e.style.transform = `translate3d(0,${(1 - q) * 36}px,0)`;
      });
    };

    let cadre = 0;
    let vu = -1;
    const cible = () => Math.max(0, Math.min(TOTAL, (window.scrollY - root.offsetTop) / H));
    const boucle = () => {
      cadre = 0;
      const but = cible();
      // Petite inertie : le mouvement reste doux même avec une molette crantée.
      vu = vu < 0 || Math.abs(but - vu) > 1.6 ? but : vu + (but - vu) * 0.2;
      if (Math.abs(but - vu) < 0.0006) vu = but;
      dessine(vu);
      if (vu !== but) cadre = requestAnimationFrame(boucle);
    };
    const suit = () => {
      const dedans = window.scrollY < root.offsetTop + root.offsetHeight - H * 0.35;
      if (dedans) html.dataset.voyage = "on";
      else delete html.dataset.voyage;
      if (!cadre && window.scrollY < root.offsetTop + root.offsetHeight + H) cadre = requestAnimationFrame(boucle);
    };
    const refait = () => {
      mesure();
      vu = -1;
      suit();
    };

    mesure();
    dessine(cible());
    root.dataset.pret = "1";
    suit();
    window.addEventListener("scroll", suit, { passive: true });
    window.addEventListener("resize", refait);
    document.fonts?.ready.then(refait);
    window.addEventListener("load", refait);
    return () => {
      cancelAnimationFrame(cadre);
      window.removeEventListener("scroll", suit);
      window.removeEventListener("resize", refait);
      window.removeEventListener("load", refait);
      delete html.dataset.voyage;
    };
  }, [reduced]);

  const passer = () => {
    const but = document.getElementById("accueil");
    if (!but) return;
    const lenis = getLenis();
    const haut = but.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(haut, { immediate: true, force: true });
    else window.scrollTo({ top: haut, behavior: "instant" });
    but.focus({ preventScroll: true });
  };

  const phrase = (slug: (typeof PROJETS)[number]["slug"]) => t(`phrases.${slug}`);

  return (
    <section ref={racine} aria-label={t("label")} className="voyage relative bg-papier text-encre" style={{ height: `${(TOTAL + 1) * 100}lvh` }}>
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        {/* Ouverture : les trois points. */}
        <div data-panneau className="absolute inset-0 bg-papier">
          {[0, 1, 2].map((i) => (
            <span key={i} data-trois className="absolute -left-[50px] -top-[50px] block h-[100px] w-[100px]">
              <i className="saut block h-full w-full rounded-full bg-encre" style={{ "--i": i } as React.CSSProperties} />
            </span>
          ))}
          <p className="absolute inset-x-0 bottom-[max(2.5rem,12svh)] flex flex-col items-center gap-3 text-[18px] font-medium">
            {t("scroll")}
            <svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true" className="text-rouge">
              <path d="M9 2v21M2 16l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        </div>

        {/* Un panneau par projet. */}
        {PROJETS.map(({ slug, noir }) => (
          <div key={slug} data-panneau className={`invisible absolute inset-0 ${noir ? "theme-dark bg-encre text-papier" : "bg-papier text-encre"}`}>
            <div className="absolute inset-x-5 top-[13svh] z-10 min-[900px]:inset-x-auto min-[900px]:left-[max(5vw,2.5rem)] min-[900px]:top-1/2 min-[900px]:w-[31vw] min-[900px]:max-w-[460px] min-[900px]:-translate-y-1/2">
              <h2 data-m>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span data-k="texte" className={noir ? "inline-block rounded-2xl bg-papier px-5 py-3" : "inline-block"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/logos/${slug}.svg`} alt={NOMS[slug]} className="h-9 w-auto max-w-full min-[900px]:h-[clamp(2.25rem,4.1vw,3.6rem)]" />
                </span>
              </h2>
              <p data-m className="mt-4 min-[900px]:mt-8">
                <span data-k="texte" className="block max-w-[20ch] text-balance text-[clamp(1.35rem,2.3vw,2.1rem)] font-medium leading-tight">
                  {phrase(slug)}
                </span>
              </p>
              <p data-m className="mt-4 min-[900px]:mt-8">
                <span data-k="texte" className="inline-block">
                  <Link href={`/realisations/${slug}`} className="btn-rouge">
                    {t("open")}
                  </Link>
                </span>
              </p>
            </div>
            <div data-boite aria-hidden="true" className="boite">
              <Decor slug={slug} t={t} />
            </div>
          </div>
        ))}

        {/* La fin : le logo. */}
        <div data-panneau className="invisible absolute inset-0 bg-papier">
          <svg viewBox="0 0 1920 1080" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <g data-marque>
              {CB.map((d, i) => (
                <path key={i} data-lo d={d} transform="translate(0 100)" fill="#080808" stroke="#080808" fillOpacity="0" strokeWidth="0" />
              ))}
              {CB.map((_, i) => (
                <circle key={i} data-pp r="0" fill="#080808" />
              ))}
            </g>
            <g transform="translate(589 638.1) scale(3.68)" fill="none" stroke="#080808" strokeWidth="10.6" strokeLinecap="round" strokeLinejoin="round">
              {NOM.map((d, i) => (
                <path key={i} data-to d={d} />
              ))}
            </g>
            <circle data-stylo r="0" fill="#080808" />
          </svg>
          <div data-entrer className="invisible absolute inset-x-0 top-[70%] flex justify-center min-[900px]:top-[73%]">
            <button type="button" onClick={passer} className="btn-rouge min-h-[56px] px-10 text-[19px]">
              {t("enter")}
            </button>
          </div>
        </div>

        <i data-point aria-hidden="true" className="pointer-events-none absolute -left-[50px] -top-[50px] z-20 block h-[100px] w-[100px] rounded-full opacity-0 transition-[background-color] duration-200" />

        {/* Logo, bouton Passer et repère de progression. */}
        <div className="voyage-haut absolute inset-x-5 top-5 z-30 flex items-center justify-between min-[900px]:inset-x-[max(5vw,2.5rem)] min-[900px]:top-8">
          <Logo seul className="h-9 w-auto min-[900px]:h-11" />
          <button type="button" onClick={passer} className="min-h-[44px] rounded-[12px] border-2 border-current px-5 text-[17px] font-semibold transition-colors hover:border-rouge hover:bg-rouge hover:text-papier">
            {t("skip")}
          </button>
        </div>
        <div data-barre aria-hidden="true" className="absolute right-2 top-[27%] z-30 min-[900px]:top-1/2 flex -translate-y-1/2 flex-col gap-2 transition-opacity duration-300 min-[900px]:right-5 min-[900px]:gap-3">
          {PROJETS.map(({ slug }) => (
            <span key={slug} data-repere className="repere" />
          ))}
        </div>
      </div>
    </section>
  );
}

const img = (src: string, className: string, style?: React.CSSProperties) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/voyage/${src}.webp`} alt="" loading="lazy" decoding="async" className={className} style={style} />
);

/** Le décor de chaque projet, dans un cadre de 800 × 600. */
function Decor({ slug, t }: { slug: (typeof PROJETS)[number]["slug"]; t: ReturnType<typeof useTranslations> }) {
  switch (slug) {
    case "trouvetout224":
      return (
        <>
          <div data-m className="absolute left-[130px] top-[50px] w-[650px]">
            <div data-k="ecran">{img("trouvetout224", "block w-full rounded-[22px] border-[5px] border-encre")}</div>
          </div>
          <div data-m className="absolute left-[30px] top-[210px] w-[250px]">
            <div data-k="annonce">{img("annonce", "block w-full rounded-[22px] border-4 border-encre bg-papier")}</div>
          </div>
          <div data-m className="absolute right-[30px] top-[330px]">
            <p data-k="bulle" className="origin-right rounded-[22px] bg-[#1B8B3B] px-7 py-4 text-[27px] font-semibold text-white">{t("tt.ask")}</p>
          </div>
          <div data-m className="absolute right-[60px] top-[425px]">
            <p data-k="bulle" className="origin-right rounded-[22px] border-4 border-encre bg-papier px-7 py-3 text-[27px] font-semibold text-encre">{t("tt.answer")}</p>
          </div>
          <div data-m className="absolute left-[60px] top-[330px]">
            <p data-k="vendu" className="rounded-2xl border-[9px] border-rouge bg-papier px-6 py-1 text-[60px] font-extrabold leading-tight text-rouge">{t("tt.sold")}</p>
          </div>
        </>
      );
    case "passpay":
      return (
        <>
          <div data-m className="absolute left-[60px] top-[10px]">
            <div data-k="planche" className="grid h-[560px] w-[680px] grid-cols-5 place-items-center rounded-[36px] bg-papier p-6">
              {Array.from({ length: 20 }, (_, i) => (
                <span
                  key={i}
                  data-k="tuile"
                  className="block h-[112px] w-[112px]"
                  style={{ backgroundImage: "url(/voyage/abonnements.webp)", backgroundSize: "500% 400%", backgroundPosition: `${(i % 5) * 25}% ${(Math.floor(i / 5) * 100) / 3}%` }}
                />
              ))}
            </div>
          </div>
          <div data-m className="absolute left-[230px] top-[330px]">
            <div data-k="paye" className="flex w-[430px] items-center gap-6 rounded-[30px] border-[5px] border-[#2F5BFF] bg-papier p-7 text-encre">
              <svg width="84" height="84" viewBox="0 0 100 100" className="shrink-0">
                <circle cx="50" cy="50" r="50" fill="#2F5BFF" />
                <path data-k="coche" pathLength={1} strokeDasharray="1 2" d="M28 52L44 68L73 35" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p>
                <b className="block text-[44px] font-bold leading-none">{t("pp.paid")}</b>
                <span className="mt-2 block text-[23px]">{t("pp.how")}</span>
              </p>
            </div>
          </div>
        </>
      );
    case "karan":
      return (
        <>
          <div data-m className="absolute left-[6px] top-[120px] w-[262px]">
            <div data-k="cours">{img("cours", "block w-full rounded-[18px] border-4 border-encre")}</div>
          </div>
          <svg data-m className="absolute left-[268px] top-[290px]" width="70" height="60" viewBox="0 0 70 60">
            <path data-k="fleche" pathLength={1} strokeDasharray="1 2" d="M4 44C20 14 40 10 62 30M62 30l-3-17M62 30l-17 3" fill="none" stroke="#1971C2" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div data-m className="absolute left-[350px] top-[50px] w-[240px]">
            <div data-k="fiche" className="h-[505px] overflow-hidden rounded-[30px] border-[5px] border-encre bg-papier">
              {img("fiche", "block w-full")}
            </div>
          </div>
          <div data-m className="absolute left-[535px] top-[215px] h-[340px] w-[310px]">
            <div data-k="salut" className="absolute inset-0 origin-bottom">{img("k-salut", "h-full w-full object-contain")}</div>
            <div data-k="joie" className="absolute inset-0 origin-bottom">{img("k-joie", "h-full w-full object-contain")}</div>
          </div>
        </>
      );
    case "carnet-plus":
      return (
        <>
          <div data-m className="absolute left-[40px] top-[50px]">
            <div data-k="feuille" className="cahier relative h-[480px] w-[720px] overflow-hidden rounded-[28px] bg-papier text-[#1f3fae]">
              <p data-k="ligne" className="ecrit absolute left-[110px] top-[118px]">{t("ca.line1")}</p>
              <p data-k="ligne" className="ecrit absolute left-[110px] top-[214px]">{t("ca.line2")}</p>
            </div>
          </div>
          <div data-m className="absolute right-[70px] top-[82px]">
            <p data-k="puce" className="flex items-center gap-3 rounded-[16px] bg-[#0f6a58] px-5 py-3 text-[25px] font-semibold text-white">
              <svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
                <path d="M5 15C14 7 26 7 35 15M11 22C16 17 24 17 29 22M5 5L35 35" />
              </svg>
              {t("ca.offline")}
            </p>
          </div>
        </>
      );
    case "pres-dici":
      return (
        <>
          <span data-m className="absolute left-[40px] top-[490px] block h-[100px] w-[100px]">
            <i data-k="depart" className="block h-full w-full rounded-full bg-[#C8F04A]" />
          </span>
          <svg data-m className="absolute left-0 top-0" width="800" height="600" viewBox="0 0 800 600">
            <mask id="chemin" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="600">
              <path data-k="chemin" pathLength={1} strokeDasharray="1 2" d="M90 540H330V300H500" fill="none" stroke="#fff" strokeWidth="30" />
            </mask>
            <path mask="url(#chemin)" d="M90 540H330V300H500" fill="none" stroke="#080808" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 18" />
          </svg>
          {(
            [
              ["tresses", 520, 160, 260],
              ["ongles", 130, 90, 140],
              ["coupe", 430, 450, 130],
            ] as const
          ).map(([f, x, y, w]) => (
            <div key={f} data-m className="absolute" style={{ left: x, top: y, width: w, height: w }}>
              <div data-k="photo" className="h-full w-full">{img(f, "h-full w-full rounded-full border-[7px] border-encre object-cover")}</div>
            </div>
          ))}
          <div data-m className="absolute right-[30px] top-[70px]">
            <p data-k="bulle" className="rounded-[18px] bg-encre px-6 py-3 text-[27px] font-semibold text-papier">{t("pd.near")}</p>
          </div>
          <div data-m className="absolute right-[20px] top-[440px]">
            <p data-k="bulle" className="rounded-[18px] bg-[#C8F04A] px-6 py-3 text-[27px] font-semibold text-encre">{t("pd.booked")}</p>
          </div>
        </>
      );
    case "doigtee":
      return (
        <>
          <p data-m className="absolute inset-x-0 top-[24px] flex justify-center text-[88px] font-bold leading-none text-papier">
            {[..."Doigtée"].map((l, i) => (
              <span key={i} data-k="lettre" className="inline-block">
                {l}
              </span>
            ))}
          </p>
          {LETTRES.flatMap((ligne, r) =>
            [...ligne].map((c, i) => (
              <div key={c} data-m className="absolute" style={{ left: 38 + i * 71 + r * 22, top: 172 + r * 82 }}>
                <span data-k="touche" className="touche">
                  {c}
                </span>
              </div>
            )),
          )}
        </>
      );
  }
}
