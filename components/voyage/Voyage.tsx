"use client";

import { useTranslations } from "next-intl";
import { Fragment, useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/layout/Logo";
import { CB, NOM } from "@/lib/marque";
import { hasFinePointer, useReducedMotion } from "@/lib/motion";
import { arrivee } from "./arrivee";
import { dessinePhrase, mesurePhrase, type Phrase } from "./mots";
import { cl, DESSIN, DEVANT, ICONES, io, LETTRES, mix, ou, p, SCENES, VOLS, type Pieces } from "./scenes";

/**
 * Les étapes : ouverture, phrases et projets en alternance, fin.
 * `n` : numéro du panneau (0 ouverture, 1 à 6 projets, 7 fin) ou de la phrase.
 * `l` : longueur, en hauteurs d'écran.
 */
type Etape = { genre: "panneau" | "phrase"; n: number; l: number };
const ETAPES: Etape[] = [
  { genre: "panneau", n: 0, l: 0.8 },
  { genre: "phrase", n: 0, l: 1.15 },
  ...[1, 2, 3, 4, 5, 6].flatMap<Etape>((n) => [
    { genre: "phrase", n, l: 1.15 },
    { genre: "panneau", n, l: 1.8 },
  ]),
  { genre: "phrase", n: 7, l: 1.3 },
  { genre: "panneau", n: 7, l: 2 },
];
const PHRASES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const FIL = [1, 2, 3, 4, 5, 6] as const;
/** Même condition que la variante `cote:` (tailwind.config.ts) : texte à gauche, décor à droite. */
const COTE = "(min-width: 900px), (min-width: 600px) and (orientation: landscape)";
const LONGUEURS = ETAPES.map((e) => e.l);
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

/** `z` : profondeur. Les couches proches bougent plus vite que les lointaines. */
type Morceau = { e: HTMLElement; x: number; y: number; k: number; z: number };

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
    const ecran = root.firstElementChild as HTMLElement;
    const blocs = $<HTMLElement>("[data-phrase]");
    const fil = $<HTMLElement>("[data-fil]")[0];
    const bouts = $<HTMLElement>("[data-bout]");
    const defile = $<HTMLElement>("[data-defile]")[0];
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
    let phrases: Phrase[] = [];
    // La souris décale un peu les couches : c'est ce qui donne la profondeur.
    const souris = { x: 0, y: 0, bx: 0, by: 0 };

    const mesure = () => {
      W = root.clientWidth;
      // La hauteur du cadre, pas celle de la fenêtre : elle ne bouge pas quand la barre du téléphone se cache.
      H = ecran.clientHeight;
      petit = !window.matchMedia(COTE).matches;
      const o = ecran.getBoundingClientRect();
      // Téléphone debout : le décor commence sous le texte le plus long, jamais dessus.
      const bas = petit ? Math.max(...$<HTMLElement>("[data-texte]").map((e) => e.offsetTop + e.offsetHeight)) + 22 : 0;
      const haut = Math.max(H * 0.44, bas);
      const k = petit ? Math.min((W - 20) / 790, (H * 0.5) / 600, (H - haut - 24) / 600) : Math.min((W * 0.55) / 800, (H * 0.74) / 600);
      boite = petit ? { x: (W - 800 * k) / 2, y: haut, k } : { x: W * 0.69 - 400 * k, y: H * 0.53 - 300 * k, k };
      root.style.setProperty("--boite", `translate(${boite.x}px,${boite.y}px) scale(${k})`);
      // Centre de chaque morceau au repos, pour la spirale.
      morceaux = panneaux.map((n) =>
        $<HTMLElement>("[data-m]", n).map((e) => {
          const avant = e.style.transform;
          e.style.transform = "none";
          const r = e.getBoundingClientRect();
          e.style.transform = avant;
          return { e, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, k: e.closest("[data-boite]") ? k : 1, z: Number(e.dataset.z ?? 0) };
        }),
      );
      phrases = blocs.map((b) => mesurePhrase(b, W, H, o));
    };

    /** Spirale : chaque morceau tourne autour du point en rétrécissant, les plus proches d'abord. */
    const aspire = (i: number, a: number, s: number) => {
      const max = Math.hypot(W, H) / 2;
      for (const m of morceaux[i]) {
        const dx = m.x - W / 2;
        const dy = m.y - H / 2;
        const g = cl(a * 1.45 - 0.45 * (Math.hypot(dx, dy) / max));
        const ox = -souris.x * m.z * 0.22;
        const oy = (0.5 - s) * m.z - souris.y * m.z * 0.16;
        if (g <= 0) {
          m.e.style.transform = m.z ? `translate3d(${ox}px,${oy}px,0)` : "none";
          continue;
        }
        const e = g * g * (3 - 2 * g);
        const an = e * 3.4;
        const c = Math.cos(an) * (1 - e);
        const n = Math.sin(an) * (1 - e);
        m.e.style.transform = `translate3d(${(dx * c - dy * n - dx) / m.k + ox * (1 - e)}px,${(dx * n + dy * c - dy) / m.k + oy * (1 - e)}px,0) rotate(${an}rad) scale(${1 - e})`;
      }
    };

    // Tant que le point a de l'élan, on redessine : il finit toujours bien rond.
    let elan = false;
    const place = (x: number, y: number, r: number, vx = 0, vy = 0) => {
      const v = Math.min(0.35, Math.hypot(vx, vy) / 60);
      elan = v > 0.01;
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
    /** Le point parle : il prend la couleur de la marque et sort les mots. */
    const dit = (n: number, v: number, r: number) => {
      const [X, Y, R] = dessinePhrase(phrases[n], n, v, W, H, r);
      point.style.opacity = "1";
      point.style.background = "rgb(var(--rouge))";
      place(X, Y, R, X - derniere[0], Y - derniere[1]);
      derniere = [X, Y];
    };
    const dessine = (x: number) => {
      let etape = DEBUTS.length - 1;
      while (etape > 0 && x < DEBUTS[etape]) etape--;
      const v = cl((x - DEBUTS[etape]) / LONGUEURS[etape]);
      const r = petit ? 20 : 32;
      const { genre, n: num } = ETAPES[etape];
      const parle = genre === "phrase";
      // Une phrase se dit dans le décor vide du projet d'avant.
      const i = parle ? Math.max(0, num - 1) : num;
      const u = parle ? 1 : v;
      const noir = i >= 1 && i <= 6 && PROJETS[i - 1].noir;
      const ouvre = i && !parle ? p(u, 0, i === 7 ? 0.09 : 0.12) : 1;

      blocs.forEach((b, k) => {
        const la = parle && k === num;
        b.style.visibility = la ? "visible" : "hidden";
        b.style.color = noir ? "#fff" : "#080808";
      });
      // La phrase s'écrit en petit en bas, un bout de plus à chaque projet.
      const dernier = i >= 1 && i <= 6 ? i : 0;
      fil.style.opacity = String(dernier ? (parle ? (petit ? p(v, 0, 0.12) : 1) : petit ? 0 : p(u, 0.12, 0.2)) * (num === 7 && parle ? 1 - p(v, 0.8, 0.95) : 1) : 0);
      fil.style.color = noir ? "#fff" : "#080808";
      bouts.forEach((e, k) => {
        const q = k + 1 < dernier ? 1 : k + 1 === dernier ? ou(petit ? p(v, 0.02, 0.2) : p(u, 0.14, 0.3)) : 0;
        e.style.opacity = String(q * (k + 1 === dernier || num === 7 ? 1 : 0.55));
        e.style.transform = `translate3d(0,${(1 - q) * 18}px,0)`;
      });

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
        defile.style.opacity = String(1 - p(u, 0.25, 0.6));
        trois[0].style.visibility = parle ? "hidden" : "inherit";
        point.style.opacity = "0";
        if (parle) dit(num, v, r);
        return;
      }
      if (i === 7) {
        point.style.opacity = "0";
        fin(u);
        return;
      }

      const s = p(u, 0.1, 0.8);
      const a = p(u, 0.82, 0.98);
      if (parle) {
        // Le projet est déjà avalé : il ne reste que le point et ses mots.
        aspire(i, 1, 1);
        dit(num, v, r);
        return;
      }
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
      aspire(i, a, s);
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
      souris.x += (souris.bx - souris.x) * 0.08;
      souris.y += (souris.by - souris.y) * 0.08;
      const bouge = Math.abs(souris.bx - souris.x) + Math.abs(souris.by - souris.y) > 0.004;
      elan = false;
      dessine(vu);
      if (vu !== but || bouge || elan) cadre = requestAnimationFrame(boucle);
    };
    const suit = () => {
      const dedans = window.scrollY < root.offsetTop + root.offsetHeight - H * 0.35;
      if (dedans) html.dataset.voyage = "on";
      else delete html.dataset.voyage;
      if (!cadre && window.scrollY < root.offsetTop + root.offsetHeight + H) cadre = requestAnimationFrame(boucle);
    };
    const regarde = (e: PointerEvent) => {
      if (html.dataset.voyage !== "on") return;
      souris.bx = (e.clientX / W) * 2 - 1;
      souris.by = (e.clientY / H) * 2 - 1;
      if (!cadre) cadre = requestAnimationFrame(boucle);
    };
    let [avantW, avantH] = [0, 0];
    const redim = () => {
      // La barre d'adresse du téléphone change la fenêtre, pas le cadre : rien à refaire.
      if (root.clientWidth === avantW && ecran.clientHeight === avantH) return;
      refait();
    };
    const refait = () => {
      [avantW, avantH] = [root.clientWidth, ecran.clientHeight];
      mesure();
      vu = -1;
      suit();
    };

    mesure();
    dessine(cible());
    root.dataset.pret = "1";
    suit();
    window.addEventListener("scroll", suit, { passive: true });
    window.addEventListener("resize", redim);
    if (hasFinePointer()) window.addEventListener("pointermove", regarde, { passive: true });
    document.fonts?.ready.then(refait);
    window.addEventListener("load", refait);
    return () => {
      cancelAnimationFrame(cadre);
      window.removeEventListener("scroll", suit);
      window.removeEventListener("resize", redim);
      window.removeEventListener("pointermove", regarde);
      window.removeEventListener("load", refait);
      delete html.dataset.voyage;
    };
  }, [reduced]);

  const phrase = (slug: (typeof PROJETS)[number]["slug"]) => t(`phrases.${slug}`);

  return (
    <section ref={racine} data-nav="light" aria-label={t("label")} className="voyage relative bg-papier text-encre" style={{ height: `${(TOTAL + 1) * 100}lvh` }}>
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        {/* Ouverture : les trois points. */}
        <div data-panneau className="absolute inset-0 bg-papier">
          {[0, 1, 2].map((i) => (
            <span key={i} data-trois className="absolute -left-[50px] -top-[50px] block h-[100px] w-[100px]">
              <i className="saut block h-full w-full rounded-full bg-encre" style={{ "--i": i } as React.CSSProperties} />
            </span>
          ))}
          <p data-defile className="absolute inset-x-0 bottom-[calc(100lvh-100svh+max(2rem,9svh))] flex flex-col items-center gap-3 text-[18px] font-medium">
            {t("scroll")}
            <svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true" className="text-rouge">
              <path d="M9 2v21M2 16l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        </div>

        {/* Un panneau par projet. */}
        {PROJETS.map(({ slug, noir }) => (
          <div key={slug} data-panneau className={`invisible absolute inset-0 ${noir ? "theme-dark bg-encre text-papier" : "bg-papier text-encre"}`}>
            <div data-texte className="texte-projet absolute inset-x-5 top-[13svh] z-10 cote:inset-x-auto cote:left-[max(5vw,2.5rem)] cote:top-1/2 cote:w-[31vw] cote:max-w-[460px] cote:-translate-y-1/2">
              <h2 data-m>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span data-k="texte" className={noir ? "inline-block rounded-2xl bg-papier px-5 py-3" : "inline-block"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/logos/${slug}.svg`} alt={NOMS[slug]} className="h-9 w-auto max-w-full cote:h-[clamp(2.25rem,4.1vw,3.6rem)]" />
                </span>
              </h2>
              <p data-m className="mt-4 cote:mt-8">
                <span data-k="texte" className="block max-w-[20ch] text-balance text-[clamp(1.35rem,2.3vw,2.1rem)] font-medium leading-tight">
                  {phrase(slug)}
                </span>
              </p>
              <p data-m className="mt-4 cote:mt-8">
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
            {/* Ce qui passe devant le point. */}
            <div data-boite aria-hidden="true" className="boite pointer-events-none z-[25]">
              <Avant slug={slug} />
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
          <div data-entrer className="invisible absolute inset-x-5 top-[66%] flex flex-col items-center justify-center gap-3 cote:top-[73%] cote:flex-row">
            <button type="button" onClick={() => arrivee(true)} className="btn-rouge min-h-[56px] px-10 text-[19px]">
              {t("enter")}
            </button>
            <Link href="/contact" className="btn-line min-h-[56px] bg-papier px-8 text-[19px]">
              {t("start")}
            </Link>
          </div>
        </div>

        {/* Les phrases : le point les sort, puis les avale. */}
        {PHRASES.map((n) => (
          <div key={n} data-phrase className="phrase invisible">
            <p className="sr-only">{t(`mots.${n}`)}</p>
            <p aria-hidden="true">
              <Mots texte={t(`mots.${n}`)} />
            </p>
          </div>
        ))}
        <p data-fil aria-hidden="true" className="fil opacity-0">
          {FIL.map((n) => (
            <Fragment key={n}>
              <span data-bout>{t(`fil.${n}`)}</span>{" "}
            </Fragment>
          ))}
        </p>

        <i data-point aria-hidden="true" className="pointer-events-none absolute -left-[50px] -top-[50px] z-20 block h-[100px] w-[100px] rounded-full opacity-0 transition-[background-color] duration-200" />

        {/* Logo, bouton Passer et repère de progression. */}
        <div className="voyage-haut absolute inset-x-5 top-5 z-30 flex items-center justify-between cote:inset-x-[max(5vw,2.5rem)] cote:top-8">
          <Logo seul className="h-9 w-auto cote:h-11" />
          <button type="button" onClick={() => arrivee(false)} className="min-h-[44px] rounded-[12px] border-2 border-current px-5 text-[17px] font-semibold transition-colors hover:border-rouge hover:bg-rouge hover:text-papier">
            {t("skip")}
          </button>
        </div>
        <div data-barre aria-hidden="true" className="absolute right-2 top-[27%] z-30 cote:top-1/2 flex -translate-y-1/2 flex-col gap-2 transition-opacity duration-300 cote:right-5 cote:gap-3">
          {PROJETS.map(({ slug }) => (
            <span key={slug} data-repere className="repere" />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Une phrase découpée en mots et en lettres. Le point final (ou celui du « ? ») n'est pas écrit : c'est le point rouge. */
function Mots({ texte }: { texte: string }) {
  const question = texte.endsWith("?");
  const mots = (question ? texte : texte.replace(/\.$/, "")).split(" ");
  return (
    <>
      {mots.map((mot, w) => (
        <span key={w}>
          <span data-mot className="mot">
            {[...mot].map((c, j) => (
              <span key={j} data-l className="lettre">
                {c === "?" ? <span className="sans-rond">?</span> : c}
                {c === "?" && <i data-fin className="dessous" />}
              </span>
            ))}
            {!question && w === mots.length - 1 && <i data-fin className="final" />}
          </span>{" "}
        </span>
      ))}
    </>
  );
}

const img = (src: string, className: string, style?: React.CSSProperties) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/voyage/${src}.webp`} alt="" loading="lazy" decoding="async" className={className} style={style} />
);

/** Une annonce, découpée dans la planche de 5 × 2 images. */
const annonce = ([x, y, w, z, n]: (typeof VOLS)[number], i: number, k: string) => (
  <div key={`${k}${i}`} data-m data-z={z} className="absolute" style={{ left: x, top: y, width: w, height: w * 1.25 }}>
    <div
      data-k={k}
      className="h-full w-full rounded-[14px] border-[3px] border-encre bg-papier"
      style={{ backgroundImage: "url(/voyage/annonces.webp)", backgroundSize: "500% 200%", backgroundPosition: `${(n % 5) * 25}% ${Math.floor(n / 5) * 100}%` }}
    />
  </div>
);

const fondIcone = (n: number): React.CSSProperties => ({
  backgroundImage: "url(/voyage/abonnements.webp)",
  backgroundSize: "500% 400%",
  backgroundPosition: `${(n % 5) * 25}% ${(Math.floor(n / 5) * 100) / 3}%`,
});

/** La couche la plus proche : elle passe devant le point. */
function Avant({ slug }: { slug: (typeof PROJETS)[number]["slug"] }) {
  if (slug === "trouvetout224") return <>{DEVANT.map((v, i) => annonce(v, i, "devant"))}</>;
  if (slug === "carnet-plus") {
    return (
      <>
        <svg data-m data-z="190" className="absolute left-[500px] top-[515px]" width="400" height="120" viewBox="0 0 400 120">
          <g data-k="outil" className="piece-svg">
            <g transform="rotate(-7 200 60)">
              <rect x="4" y="26" width="392" height="66" rx="10" fill="#C8E6DE" />
              {Array.from({ length: 24 }, (_, i) => (
                <path key={i} d={`M${20 + i * 15.6} 26v${i % 5 ? 14 : 26}`} stroke="#0f6a58" strokeWidth="3" />
              ))}
            </g>
          </g>
        </svg>
        <svg data-m data-z="260" className="absolute left-[-70px] top-[400px]" width="130" height="240" viewBox="0 0 130 240">
          <g data-k="outil" className="piece-svg">
            <g transform="rotate(24 65 120)">
              <path d="M45 60L65 12L85 60Z" fill="#fff" />
              <path d="M57 31L65 12L73 31Z" fill="#1f3fae" />
              <rect x="45" y="60" width="40" height="140" fill="#1f3fae" />
              <rect x="45" y="200" width="40" height="26" rx="8" fill="#f0a29b" />
            </g>
          </g>
        </svg>
      </>
    );
  }
  if (slug === "pres-dici") {
    // Des arbres vus du dessus, plus proches que les rues.
    return (
      <>
        {(
          [
            [60, 268, 80, 90],
            [20, 640, 120, 130],
            [470, 610, 80, 80],
            [740, 380, 110, 120],
            [386, -60, 90, 110],
          ] as const
        ).map(([x, y, w, z], i) => (
          <div key={i} data-m data-z={z} className="absolute" style={{ left: x, top: y, width: w, height: w }}>
            <i data-k="toit" className="block h-full w-full rounded-full bg-[#a5cf2f] shadow-[inset_0_0_0_10px_#b9e23c]" />
          </div>
        ))}
      </>
    );
  }
  return null;
}

/** Les pâtés de maisons : [gauche, haut, largeur, hauteur]. Les rues sont le vide entre eux. */
const PATES = [
  [-40, -160, 330, 210],
  [370, -160, 270, 210],
  [720, -160, 260, 210],
  [-40, 100, 330, 160],
  [370, 100, 270, 160],
  [720, 100, 260, 160],
  [-40, 340, 330, 160],
  [370, 340, 270, 160],
  [720, 340, 260, 160],
  [-40, 580, 330, 190],
  [370, 580, 270, 190],
  [720, 580, 260, 190],
  [-40, 820, 330, 190],
  [370, 820, 270, 190],
  [720, 820, 260, 190],
];

/** Les lettres du logo Doigtée, une par une. */
const DOIGTEE = [
  <path key="d" fill="currentColor" d="M14.40 0.00V-12.00H32.60Q40.40 -12.00 45.85 -15.15Q51.30 -18.30 54.15 -23.80Q57.00 -29.30 57.00 -36.40Q57.00 -43.40 54.20 -48.70Q51.40 -54.00 45.95 -57.00Q40.50 -60.00 32.60 -60.00H14.70V-72.00H32.60Q44.70 -72.00 53.70 -67.65Q62.70 -63.30 67.65 -55.25Q72.60 -47.20 72.60 -36.20Q72.60 -25.20 67.60 -17.05Q62.60 -8.90 53.65 -4.45Q44.70 0.00 32.70 0.00ZM5.00 0.00V-72.00H20.40V0.00Z" />,
  <g key="o">
    <circle cx="103.6" cy="-25.5" r="21" fill="#fff" stroke="currentColor" strokeWidth="12" />
    <circle cx="103.6" cy="-25.5" r="16" fill="#cfcfcf" />
    <circle data-k="oeil" cx="103.6" cy="-25.5" r="8.6" fill="#080808" />
  </g>,
  <g key="i" fill="#3d82ff">
    <rect x="136.6" y="-74.5" width="21" height="17" rx="5.5" />
    <path d="M136.6 0V-41.5a10.5 10.5 0 0 1 21 0V0Z" />
  </g>,
  <g key="g">
    <circle cx="190.6" cy="-25.5" r="21" fill="#fff" stroke="currentColor" strokeWidth="12" />
    <circle cx="190.6" cy="-25.5" r="16" fill="#cfcfcf" />
    <circle data-k="oeil" cx="190.6" cy="-25.5" r="8.6" fill="#080808" />
    <path d="M213.60 -52.00V4C213.60 16 204.60 19 190.60 19C180.60 19 173.60 16 166.60 11" fill="none" stroke="currentColor" strokeWidth="12" />
  </g>,
  <path key="t" fill="currentColor" d="M253.30 1.10Q243.50 1.10 238.75 -3.65Q234.00 -8.40 234.00 -18.10V-62.40L249.00 -68.00V-17.60Q249.00 -14.20 250.90 -12.50Q252.80 -10.80 256.80 -10.80Q258.30 -10.80 259.60 -11.10Q260.90 -11.40 262.20 -11.80V-0.40Q260.90 0.30 258.55 0.70Q256.20 1.10 253.30 1.10ZM224.50 -39.60V-51.00H262.20V-39.60Z" />,
  <path key="e1" fill="currentColor" d="M293.20 1.00Q284.70 1.00 278.40 -2.35Q272.10 -5.70 268.65 -11.70Q265.20 -17.70 265.20 -25.50Q265.20 -33.40 268.65 -39.35Q272.10 -45.30 278.30 -48.65Q284.50 -52.00 292.70 -52.00Q300.60 -52.00 306.40 -48.80Q312.20 -45.60 315.40 -39.90Q318.60 -34.20 318.60 -26.50Q318.60 -24.90 318.50 -23.55Q318.40 -22.20 318.20 -21.00H274.00V-30.90H306.10L303.50 -29.10Q303.50 -35.30 300.55 -38.25Q297.60 -41.20 292.50 -41.20Q286.60 -41.20 283.35 -37.20Q280.10 -33.20 280.10 -25.20Q280.10 -17.40 283.35 -13.60Q286.60 -9.80 293.10 -9.80Q296.70 -9.80 299.30 -11.00Q301.90 -12.20 303.20 -14.90H317.30Q314.80 -7.50 308.75 -3.25Q302.70 1.00 293.20 1.00ZM296.60 -58.30H283.40L293.30 -74.00H313.10Z" />,
  <path key="e2" fill="currentColor" d="M348.60 1.00Q340.10 1.00 333.80 -2.35Q327.50 -5.70 324.05 -11.70Q320.60 -17.70 320.60 -25.50Q320.60 -33.40 324.05 -39.35Q327.50 -45.30 333.70 -48.65Q339.90 -52.00 348.10 -52.00Q356.00 -52.00 361.80 -48.80Q367.60 -45.60 370.80 -39.90Q374.00 -34.20 374.00 -26.50Q374.00 -24.90 373.90 -23.55Q373.80 -22.20 373.60 -21.00H329.40V-30.90H361.50L358.90 -29.10Q358.90 -35.30 355.95 -38.25Q353.00 -41.20 347.90 -41.20Q342.00 -41.20 338.75 -37.20Q335.50 -33.20 335.50 -25.20Q335.50 -17.40 338.75 -13.60Q342.00 -9.80 348.50 -9.80Q352.10 -9.80 354.70 -11.00Q357.30 -12.20 358.60 -14.90H372.70Q370.20 -7.50 364.15 -3.25Q358.10 1.00 348.60 1.00Z" />,
];

/** La déchirure du cours : le même zigzag pour les deux moitiés. */
const DENTS = Array.from({ length: 15 }, (_, i) => `${i % 2 ? 55 : 46}% ${(i * 100) / 14}%`);
const GAUCHE = `polygon(0 0,${DENTS.join(",")},0 100%)`;
const DROITE = `polygon(100% 0,${DENTS.join(",")},100% 100%)`;

/** Le décor de chaque projet, dans un cadre de 800 × 600. */
function Decor({ slug, t }: { slug: (typeof PROJETS)[number]["slug"]; t: ReturnType<typeof useTranslations> }) {
  switch (slug) {
    case "trouvetout224":
      return (
        <>
          {VOLS.map((v, i) => annonce(v, i, "vol"))}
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
          {ICONES.map(([x, y, w, z, n], i) => (
            <div key={i} data-m data-z={z} className="absolute" style={{ left: x, top: y, width: w, height: w }}>
              <div data-k="icone" className="h-full w-full [clip-path:inset(8%_round_17%)]" style={fondIcone(n)} />
            </div>
          ))}
          <div data-m className="absolute left-[60px] top-[10px]">
            <div data-k="planche" className="grid h-[560px] w-[680px] grid-cols-5 place-items-center rounded-[36px] bg-papier p-6">
              {Array.from({ length: 20 }, (_, i) => (
                <span key={i} data-k="tuile" className="block h-[112px] w-[112px]" style={fondIcone(i)} />
              ))}
            </div>
          </div>
          <div data-m className="absolute left-[170px] top-[200px]">
            <div data-k="refus" className="flex w-[460px] items-center gap-6 rounded-[30px] border-[5px] border-rouge bg-papier p-7 text-encre">
              <svg width="84" height="84" viewBox="0 0 100 100" className="shrink-0">
                <circle cx="50" cy="50" r="50" fill="rgb(var(--rouge))" />
                <path d="M33 33L67 67M67 33L33 67" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
              </svg>
              <p>
                <b className="block text-[44px] font-bold leading-none">{t("pp.refused")}</b>
                <span className="mt-2 block text-[23px]">{t("pp.card")}</span>
              </p>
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
          {(
            [
              ["π", 40, -130, 190, 40],
              ["√x", 470, -130, 170, 70],
              ["∞", -50, 440, 210, 90],
              ["Σ", 700, 560, 220, 60],
              ["x²", 300, 580, 190, 110],
            ] as const
          ).map(([c, x, y, h, z]) => (
            <div key={c} data-m data-z={z} className="absolute" style={{ left: x, top: y }}>
              <span data-k="signe" className="block font-semibold leading-none text-[#d9e8f7]" style={{ fontFamily: "var(--font-main), cursive", fontSize: h }}>
                {c}
              </span>
            </div>
          ))}
          <div data-m className="absolute left-[-6px] top-[100px] h-[350px] w-[262px]">
            {[GAUCHE, DROITE].map((forme, i) => (
              <div key={i} data-k="moitie" className="absolute inset-0">
                {img("cours", "block w-full rounded-[18px] border-4 border-encre", { clipPath: forme })}
              </div>
            ))}
          </div>
          <div data-m data-z="30" className="absolute left-[-8px] top-[190px] w-[256px]">
            <div data-k="quiz">{img("quiz", "block w-full rounded-[22px] border-[5px] border-encre")}</div>
          </div>
          <div data-m className="absolute left-[262px] top-[50px] w-[240px]">
            <div data-k="fiche" className="h-[505px] overflow-hidden rounded-[30px] border-[5px] border-encre bg-papier">
              {img("fiche", "block w-full")}
            </div>
          </div>
          <div data-m className="absolute left-[535px] top-[215px] h-[340px] w-[310px]">
            <div data-k="salut" className="absolute inset-0 origin-bottom">{img("k-salut", "h-full w-full object-contain")}</div>
            <div data-k="joie" className="absolute inset-0 origin-bottom">{img("k-joie", "h-full w-full object-contain")}</div>
          </div>
          <div data-m data-z="50" className="absolute left-[492px] top-[190px] w-[132px]">
            <div data-k="carte">{img("flash", "block w-full rounded-[16px] border-4 border-encre")}</div>
          </div>
        </>
      );
    case "carnet-plus":
      return (
        <>
          <div data-m data-z="50" className="absolute left-[40px] top-[50px] h-[480px] w-[720px]">
            <div data-k="dessous" className="h-full w-full rounded-[28px] bg-[#0f6a58]" />
          </div>
          <div data-m data-z="26" className="absolute left-[40px] top-[50px] h-[480px] w-[720px]">
            <div data-k="dessous" className="h-full w-full rounded-[28px] bg-[#1f3fae]" />
          </div>
          <div data-m className="absolute left-[40px] top-[50px]">
            <div data-k="feuille" className="relative h-[480px] w-[720px] overflow-hidden rounded-[28px] bg-papier text-[#1f3fae]">
              {/* Deuxième page : un dessin. */}
              <div className="cahier absolute inset-0">
                <svg width="720" height="480" viewBox="0 0 720 480" className="absolute inset-0">
                  <path data-k="dessin" pathLength={1} strokeDasharray="1 2" d={DESSIN} fill="none" stroke="#1f3fae" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {/* Première page : elle se tourne. */}
              <div data-k="page" className="cahier absolute inset-0 origin-left bg-papier">
                <p data-k="ligne" className="ecrit absolute left-[110px] top-[118px]">{t("ca.line1")}</p>
                <p data-k="ligne" className="ecrit absolute left-[110px] top-[214px]">{t("ca.line2")}</p>
              </div>
              <p data-k="ligne" className="ecrit absolute left-[400px] top-[100px] !text-[74px] text-rouge">a²+b²=c²</p>
            </div>
          </div>
          <div data-m data-z="70" className="absolute right-[-10px] top-[14px]">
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
          <svg data-m data-z="24" className="absolute left-0 top-0 overflow-visible" width="800" height="600" viewBox="0 0 800 600">
            <g data-k="quartier" className="piece-svg">
              {PATES.map(([x, y, w, h], i) => (
                <g key={i}>
                  <rect x={x} y={y} width={w} height={h} rx="16" fill={i === 5 || i === 9 ? "#eef9c9" : "#efefef"} />
                  {i !== 5 && i !== 9 && <path d={`M${x + w * 0.36} ${y + 14}V${y + h - 14}M${x + w * 0.36} ${y + h * 0.5}H${x + w - 14}M${x + w * 0.7} ${y + h * 0.5}V${y + h - 14}`} stroke="#fff" strokeWidth="6" />}
                </g>
              ))}
            </g>
          </svg>
          {(
            [
              [170, 484, 40],
              [262, 590, 40],
              [282, 372, 40],
              [376, 392, 40],
              [282, 236, 40],
            ] as const
          ).map(([x, y, w], i) => (
            <div key={i} data-m className="absolute" style={{ left: x, top: y, width: w, height: w }}>
              <i data-k="pro" className="pro block h-full w-full rounded-full border-4 border-encre" />
            </div>
          ))}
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
              ["ongles", 90, 96, 160],
              ["coupe", 436, 352, 140],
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
          {(
            [
              ["Ç", -70, 40, 60, 40],
              ["?", 770, 60, 76, 70],
              ["É", -86, 420, 96, 130],
              ["@", 690, 480, 90, 110],
              ["&", 90, 560, 70, 60],
            ] as const
          ).map(([c, x, y, w, z]) => (
            <div key={c} data-m data-z={z} className="absolute" style={{ left: x, top: y, width: w, height: w }}>
              <span data-k="perdue" className="grid h-full w-full place-items-center rounded-[22%] bg-[#262626] font-semibold text-[#8a8a8a]" style={{ fontSize: w * 0.42 }}>
                {c}
              </span>
            </div>
          ))}
          <svg data-m className="absolute left-[160px] top-[-22px] overflow-visible text-papier" width="480" height="127" viewBox="0 -78 378 100">
            {DOIGTEE.map((l, i) => (
              <g key={i} data-k="lettre" className="piece-svg">
                {l}
              </g>
            ))}
          </svg>
          {/* Les quatre doigts du logo. */}
          {[
            [0, 34, 0],
            [0, 0, 1],
            [1, 30, 2],
            [0, 26, 3],
          ].map(([bleu, haut, i]) => (
            <div key={i} data-m data-z="20" className="absolute w-[46px]" style={{ left: 286 + i * 62, top: 436 + haut, height: 300 - haut }}>
              <i data-k="doigt" className={`block h-full w-full rounded-full ${bleu ? "bg-[#3d82ff]" : "bg-papier"}`} />
            </div>
          ))}
          {LETTRES.flatMap((ligne, r) =>
            [...ligne].map((c, i) => (
              <div key={c} data-m className="absolute" style={{ left: 38 + i * 71 + r * 22, top: 150 + r * 82 }}>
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
