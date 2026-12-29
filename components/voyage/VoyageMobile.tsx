"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/layout/Logo";
import { useGrandEcran, useReducedMotion } from "@/lib/motion";
import { arrivee } from "./arrivee";
import { CASSURES, ECLATS } from "./eclats";
import { Fin, prepareFin } from "./Fin";
import { dessinePhrase, mesurePhrase, type Phrase } from "./mots";
import { Mots } from "./LigneMots";
import { cl, io, mix, ou, p } from "./scenes";

/**
 * L'ouverture sur téléphone, courte : trois points, une question, les projets
 * qui explosent et restent figés, le point les avale, une réponse, le logo.
 * Longueurs en hauteurs d'écran.
 */
const ETAPES = { ouverture: 0.5, idee: 0.95, eclat: 1.75, reponse: 0.95, fin: 1.5 };
type Etape = keyof typeof ETAPES;
const NOMS = Object.keys(ETAPES) as Etape[];
const DEBUTS = NOMS.map((_, i) => NOMS.slice(0, i).reduce((a, n) => a + ETAPES[n], 0));
const TOTAL = NOMS.reduce((a, n) => a + ETAPES[n], 0);
const RAYON = 20;

export function VoyageMobile() {
  const t = useTranslations("voyage");
  const reduced = useReducedMotion();
  const large = useGrandEcran();
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = racine.current;
    const html = document.documentElement;
    if (reduced) delete html.dataset.voyage;
    // Cachée sur ordinateur : au premier rendu, `large` n'est pas encore connu, la taille si.
    if (!root || reduced || large || !root.clientWidth) return;

    const $ = <T extends Element>(s: string, e: ParentNode = root) => [...e.querySelectorAll<T>(s)];
    const ecran = root.firstElementChild as HTMLElement;
    const panneaux = $<HTMLElement>("[data-panneau]");
    const trois = $<HTMLElement>("[data-trois]");
    const defile = $<HTMLElement>("[data-defile]")[0];
    const blocs = $<HTMLElement>("[data-phrase]");
    const legende = $<HTMLElement>("[data-legende]")[0];
    const onde = $<HTMLElement>("[data-onde]")[0];
    const point = $<HTMLElement>("[data-point]")[0];
    const cartes = $<HTMLElement>("[data-eclat]").map((e) => ({ e, bouts: $<HTMLElement>("[data-bout]", e) }));
    const fin = prepareFin(root);

    let W = 0;
    let H = 0;
    let phrases: Phrase[] = [];
    const mesure = () => {
      W = root.clientWidth;
      H = ecran.clientHeight;
      const o = ecran.getBoundingClientRect();
      root.style.setProperty("--cote", `${Math.min(W, H * 0.62) / 100}px`);
      phrases = blocs.map((b) => mesurePhrase(b, W, H, o));
    };

    let elan = false;
    let derniere: [number, number] = [0, 0];
    const place = (x: number, y: number, r: number) => {
      const vx = x - derniere[0];
      const vy = y - derniere[1];
      const v = Math.min(0.35, Math.hypot(vx, vy) / 60);
      derniere = [x, y];
      elan = v > 0.01;
      point.style.transform = `translate3d(${x}px,${y}px,0) rotate(${Math.atan2(vy, vx)}rad) scale(${(r / 50) * (1 + v)},${(r / 50) * (1 - v * 0.5)})`;
    };

    /** Les projets sortent du point, se cassent, restent suspendus, puis repartent dedans. */
    const eclate = (u: number) => {
      // Très vite, puis presque arrêté : c'est ce qui donne l'effet de temps figé.
      const fige = p(u, 0.06, 0.7);
      const z = p(u, 0.64, 0.97);
      cartes.forEach(({ e, bouts }, i) => {
        const [, cx, cy, , angle, prof] = ECLATS[i];
        const x = (cx / 100 - 0.5) * W;
        const y = (cy / 100 - 0.5) * H;
        const loin = cl(Math.hypot(x / W, y / H) / 0.7);
        const k = ou(p(u, 0.05 + loin * 0.05, 0.3 + loin * 0.06));
        const derive = 1 + fige * 0.06 * prof;
        const g = p(z, loin * 0.38, 0.6 + loin * 0.38);
        const s = g * g * (3 - 2 * g);
        const a = s * 3.6;
        const X = x * k * derive;
        const Y = y * k * derive - fige * 14 * prof;
        const c = Math.cos(a) * (1 - s);
        const n = Math.sin(a) * (1 - s);
        const r = angle * mix(-5, 1, k) + fige * angle * 0.35;
        e.style.opacity = String(g > 0.985 ? 0 : cl(k * 8));
        e.style.transform = `translate3d(${X * c - Y * n}px,${X * n + Y * c}px,0) rotate(${r + (a * 180) / Math.PI}deg) scale(${mix(0.04, 1, k) * (1 - s)})`;
        // La cassure s'ouvre après le choc, puis continue tout doucement.
        const o = ou(p(u, 0.16 + loin * 0.05, 0.34)) * 3 + fige * 4.5 * prof + s * 46;
        bouts.forEach((b, j) => {
          const m = CASSURES[i % CASSURES.length][j];
          b.style.transform = `translate3d(${m.dx * o}px,${m.dy * o}px,0) rotate(${m.r * (o / 12)}deg)`;
        });
      });
      const choc = p(u, 0.05, 0.3);
      onde.style.opacity = String(choc > 0 && choc < 1 ? 1 - choc : 0);
      onde.style.transform = `translate3d(${W / 2}px,${H / 2}px,0) scale(${mix(0.2, 9, ou(choc))})`;
      const l = ou(p(u, 0.2, 0.3)) * (1 - p(u, 0.62, 0.7));
      legende.style.opacity = String(l);
      legende.style.transform = `translate3d(0,${(1 - l) * 40}px,0)`;
      const avale = z > 0 && z < 1 ? 0.8 * io(p(z, 0.1, 0.8)) * (1 - p(z, 0.88, 1)) + 0.1 * Math.abs(Math.sin(z * 30)) * Math.sin(z * Math.PI) : 0;
      place(W / 2, H / 2, RAYON * (1 + 0.7 * Math.sin(p(u, 0, 0.12) * Math.PI) + avale));
    };

    const dit = (n: number, style: number, u: number) => {
      const [x, y, r] = dessinePhrase(phrases[n], style, u, W, H, RAYON);
      place(x, y, r);
    };

    const dessine = (x: number) => {
      let i = DEBUTS.length - 1;
      while (i > 0 && x < DEBUTS[i]) i--;
      const nom = NOMS[i];
      const u = cl((x - DEBUTS[i]) / ETAPES[nom]);
      const noir = nom === "eclat" || nom === "reponse";
      // Trois fonds : blanc, noir pour les projets, blanc pour le logo. Chacun s'ouvre depuis le point.
      const actif = noir ? 1 : nom === "fin" ? 2 : 0;
      const ouvre = nom === "eclat" || nom === "fin" ? p(u, 0, nom === "fin" ? 0.1 : 0.12) : 1;
      panneaux.forEach((n, k) => {
        n.style.visibility = k === actif || (k === actif - 1 && ouvre < 1) ? "visible" : "hidden";
        n.style.clipPath = k === actif && ouvre < 1 ? `circle(${RAYON * 1.25 + ou(ouvre) * Math.hypot(W, H) * 0.52}px at 50% 50%)` : "none";
      });
      root.dataset.noir = noir && ouvre > 0.5 ? "1" : "0";
      blocs.forEach((b, k) => (b.style.visibility = (k ? nom === "reponse" : nom === "idee") ? "visible" : "hidden"));
      point.style.opacity = nom === "ouverture" || nom === "fin" ? "0" : "1";
      trois[0].style.visibility = nom === "ouverture" ? "inherit" : "hidden";

      if (nom === "ouverture") {
        const g = io(p(u, 0.2, 0.95));
        defile.style.opacity = String(1 - p(u, 0.15, 0.5));
        trois.forEach((n, k) => {
          const d = mix((k - 1) * 74, k ? W * 0.5 + 200 + k * 74 : 0, g);
          n.style.transform = `translate3d(${W / 2 + d}px,${H / 2}px,0) scale(${(k ? 27 : mix(27, RAYON, g)) / 50})`;
        });
        derniere = [W / 2, H / 2];
        return;
      }
      defile.style.opacity = "0";
      if (nom === "idee") {
        trois.forEach((n) => (n.style.visibility = "hidden"));
        dit(0, 0, u);
      } else if (nom === "eclat") eclate(u);
      else if (nom === "reponse") {
        // Tout est avalé : il ne reste que le point et ses mots.
        [...cartes.map((c) => c.e), legende, onde].forEach((e) => (e.style.opacity = "0"));
        dit(1, 7, u);
      } else fin(u, W, H, true);
      if (nom !== "idee") trois.forEach((n) => (n.style.visibility = "hidden"));
    };

    let cadre = 0;
    let vu = -1;
    const cible = () => Math.max(0, Math.min(TOTAL, (window.scrollY - root.offsetTop) / H));
    const boucle = () => {
      cadre = 0;
      const but = cible();
      vu = vu < 0 || Math.abs(but - vu) > 1.6 ? but : vu + (but - vu) * 0.2;
      if (Math.abs(but - vu) < 0.0006) vu = but;
      elan = false;
      dessine(vu);
      if (vu !== but || elan) cadre = requestAnimationFrame(boucle);
    };
    const suit = () => {
      const dedans = window.scrollY < root.offsetTop + root.offsetHeight - H * 0.35;
      if (dedans) html.dataset.voyage = "on";
      else delete html.dataset.voyage;
      if (!cadre && window.scrollY < root.offsetTop + root.offsetHeight + H) cadre = requestAnimationFrame(boucle);
    };
    let avant = "";
    const refait = () => {
      avant = `${root.clientWidth}x${ecran.clientHeight}`;
      mesure();
      vu = -1;
      suit();
    };
    // La barre d'adresse du téléphone change la fenêtre, pas le cadre : rien à refaire.
    const redim = () => avant !== `${root.clientWidth}x${ecran.clientHeight}` && refait();

    refait();
    dessine(cible());
    root.dataset.pret = "1";
    window.addEventListener("scroll", suit, { passive: true });
    window.addEventListener("resize", redim);
    document.fonts?.ready.then(refait);
    return () => {
      cancelAnimationFrame(cadre);
      window.removeEventListener("scroll", suit);
      window.removeEventListener("resize", redim);
      delete html.dataset.voyage;
    };
  }, [reduced, large]);

  return (
    <section ref={racine} data-nav="light" aria-label={t("label")} className="voyage relative bg-papier text-encre cote:hidden" style={{ height: `${(TOTAL + 1) * 100}lvh` }}>
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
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

        {/* Les projets, cassés et figés. */}
        <div data-panneau className="invisible absolute inset-0 bg-encre text-papier">
          <i data-onde aria-hidden="true" className="absolute -left-[50px] -top-[50px] block h-[100px] w-[100px] rounded-full border-2 border-rouge opacity-0" />
          <div aria-hidden="true">
            {ECLATS.map(([nom, , , largeur, , , vertical], i) => (
              <div
                key={nom}
                data-eclat
                className="eclat"
                style={{ "--l": largeur, "--h": largeur * (vertical ? 1.25 : 0.625) } as React.CSSProperties}
              >
                {CASSURES[i % CASSURES.length].map((m, j) => (
                  <i key={j} data-bout style={{ clipPath: m.forme, backgroundImage: `url(/eclats/${nom}.webp)` }} />
                ))}
              </div>
            ))}
          </div>
          <p data-legende className="absolute inset-x-5 bottom-[calc(100lvh-100svh+1.5rem)] z-10 mx-auto w-fit rounded-[14px] bg-papier px-5 py-3 text-center text-[17px] font-semibold text-encre opacity-0">{t("deja")}</p>
        </div>

        <Fin entrer={t("enter")} demarrer={t("start")} />

        {(["0", "reponse"] as const).map((n, i) => (
          <div key={n} data-phrase className={`phrase invisible ${i ? "text-papier" : ""}`}>
            <p className="sr-only">{t(`mots.${n}`)}</p>
            <p aria-hidden="true">
              <Mots texte={t(`mots.${n}`)} />
            </p>
          </div>
        ))}
        <i data-point aria-hidden="true" className="pointer-events-none absolute -left-[50px] -top-[50px] z-20 block h-[100px] w-[100px] rounded-full bg-rouge opacity-0" />

        <div className="voyage-haut absolute inset-x-5 top-5 z-30 flex items-center justify-between">
          <Logo seul className="h-9 w-auto" />
          <button type="button" onClick={() => arrivee(false)} className="min-h-[44px] rounded-[12px] border-2 border-current px-5 text-[17px] font-semibold transition-colors">
            {t("skip")}
          </button>
        </div>
      </div>
    </section>
  );
}
