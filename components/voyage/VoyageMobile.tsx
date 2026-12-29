"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/layout/Logo";
import { useGrandEcran, useReducedMotion } from "@/lib/motion";
import { arrivee } from "./arrivee";
import { ECLATS, POUSSIERES } from "./eclats";
import { Fin, prepareFin } from "./Fin";
import { dessinePhrase, mesurePhrase, type Phrase } from "./mots";
import { Mots } from "./LigneMots";
import { cl, io, mix, ou, p } from "./scenes";

/**
 * L'ouverture sur téléphone, courte : trois points, une question, les projets
 * suspendus dans un grand espace blanc, le point les avale, une réponse, le logo.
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
    const cartes = $<HTMLElement>("[data-eclat]");
    const grains = $<HTMLElement>("[data-grain]");
    const espace = $<HTMLElement>("[data-espace]")[0];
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

    /**
     * Les projets jaillissent du point vers nous, puis le temps s'arrête : ils
     * restent suspendus, et c'est nous qui avançons doucement entre eux.
     */
    const eclate = (u: number) => {
      const avance = p(u, 0.1, 0.72);
      const z = p(u, 0.66, 0.97);
      const camera = avance * 0.3;
      /** Taille apparente d'un objet à la distance `d`, une fois la caméra avancée. */
      const vue = (d: number) => (d - 0.15) / (d - camera);

      cartes.forEach((e, i) => {
        const [, cx, cy, , bascule, angle, d] = ECLATS[i];
        const loin = (d - 1.3) / 2.1;
        const v = vue(d);
        const x = (cx / 100 - 0.5) * W * v;
        const y = (cy / 100 - 0.5) * H * v;
        const k = ou(p(u, 0.03 + loin * 0.08, 0.27 + loin * 0.08));
        const ordre = cl(Math.hypot(x / W, y / H) / 0.75);
        const g = p(z, ordre * 0.38, 0.6 + ordre * 0.38);
        const s = g * g * (3 - 2 * g);
        const a = s * 3.4;
        const c = Math.cos(a) * (1 - s) * k;
        const n = Math.sin(a) * (1 - s) * k;
        const ry = bascule * mix(3.2, 1 - avance * 0.35, k);
        e.style.opacity = String(g > 0.985 ? 0 : cl(k * 5));
        e.style.transform = `translate3d(${x * c - y * n}px,${x * n + y * c}px,0) perspective(700px) rotateY(${ry}deg) rotateZ(${angle + (a * 180) / Math.PI}deg) scale(${v * mix(0.03, 1, k) * (1 - s)})`;
      });
      grains.forEach((e, i) => {
        const [cx, cy, , d] = POUSSIERES[i];
        const v = vue(d);
        const k = ou(p(u, 0.04, 0.3));
        const s = io(p(z, 0.05 + (i % 4) * 0.1, 0.6 + (i % 4) * 0.1));
        e.style.opacity = String(cl(k * 4) * (1 - p(s, 0.9, 1)));
        e.style.transform = `translate3d(${(cx / 100 - 0.5) * W * v * k * (1 - s)}px,${(cy / 100 - 0.5) * H * v * k * (1 - s)}px,0) scale(${v * k * (1 - s * 0.7)})`;
      });

      espace.style.opacity = String(p(u, 0, 0.16) * (1 - p(u, 0.84, 1)));
      const choc = p(u, 0.03, 0.26);
      onde.style.opacity = String(choc > 0 && choc < 1 ? (1 - choc) * 0.5 : 0);
      onde.style.transform = `translate3d(${W / 2}px,${H / 2}px,0) scale(${mix(0.2, 9, ou(choc))})`;
      const l = ou(p(u, 0.2, 0.32)) * (1 - p(u, 0.62, 0.7));
      legende.style.opacity = String(l);
      legende.style.transform = `translate3d(0,${(1 - l) * 30}px,0)`;
      const avale = z > 0 && z < 1 ? 0.8 * io(p(z, 0.1, 0.8)) * (1 - p(z, 0.88, 1)) + 0.1 * Math.abs(Math.sin(z * 30)) * Math.sin(z * Math.PI) : 0;
      // Pendant l'arrêt du temps, le point s'éloigne aussi : il devient tout petit au fond.
      const recul = 1 - 0.45 * io(p(u, 0.12, 0.3)) * (1 - p(z, 0, 0.25));
      place(W / 2, H / 2, RAYON * (recul + 0.7 * Math.sin(p(u, 0, 0.12) * Math.PI) + avale));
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
      const actif = nom === "eclat" || nom === "reponse" ? 1 : nom === "fin" ? 2 : 0;
      panneaux.forEach((n, k) => (n.style.visibility = k === actif ? "visible" : "hidden"));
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
        [...cartes, ...grains, legende, onde, espace].forEach((e) => (e.style.opacity = "0"));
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

        {/* Les projets, suspendus dans le blanc. */}
        <div data-panneau className="invisible absolute inset-0 bg-papier">
          <div aria-hidden="true">
            <div data-espace className="espace absolute inset-0 opacity-0" />
            <i data-onde className="absolute -left-[50px] -top-[50px] block h-[100px] w-[100px] rounded-full border border-rouge opacity-0" />
            {POUSSIERES.map(([, , taille, distance], i) => (
              <i key={i} data-grain className="grain" style={{ width: taille, height: taille, background: `rgb(8 8 8 / ${0.75 - distance * 0.2})` }} />
            ))}
            {ECLATS.map(([nom, , , largeur, , , distance, vertical, lueur]) => (
              <div
                key={nom}
                data-eclat
                className="eclat"
                style={
                  {
                    "--l": largeur,
                    "--h": largeur * (vertical ? 1.25 : 0.625),
                    "--lueur": lueur,
                    "--brume": Math.min(0.62, Math.max(0, (distance - 1.5) * 0.34)),
                    backgroundImage: `url(/eclats/${nom}.webp)`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <p data-legende className="absolute inset-x-5 bottom-[calc(100lvh-100svh+1.75rem)] z-10 text-balance text-center text-[1.375rem] font-bold leading-tight tracking-[-0.02em] opacity-0">{t("deja")}</p>
        </div>

        <Fin entrer={t("enter")} demarrer={t("start")} />

        {(["0", "reponse"] as const).map((n) => (
          <div key={n} data-phrase className="phrase invisible">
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
