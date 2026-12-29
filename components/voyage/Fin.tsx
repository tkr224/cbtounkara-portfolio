import { Link } from "@/i18n/navigation";
import { CB, NOM } from "@/lib/marque";
import { arrivee } from "./arrivee";
import { cl, io, mix, ou, p } from "./scenes";

/** La fin : les trois points se retrouvent et dessinent le logo, puis le nom. Rend la fonction qui dessine l'instant `u`. */
export function prepareFin(root: HTMLElement) {
  const $ = <T extends Element>(s: string) => [...root.querySelectorAll<T>(s)];
  const lo = $<SVGPathElement>("[data-lo]");
  const pp = $<SVGCircleElement>("[data-pp]");
  const to = $<SVGPathElement>("[data-to]");
  const stylo = $<SVGCircleElement>("[data-stylo]")[0];
  const marque = $<SVGGElement>("[data-marque]")[0];
  const entrer = $<HTMLElement>("[data-entrer]")[0];
  const Ll = lo.map((e) => e.getTotalLength());
  const Lt = to.map((e) => e.getTotalLength());
  const longueur = Lt.reduce((a, b) => a + b, 0);

  return (u: number, W: number, H: number, petit: boolean) => {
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
}

/** Le panneau de fin : le logo, puis « Entrer » et « Démarrer un projet ». */
export function Fin({ entrer, demarrer }: { entrer: string; demarrer: string }) {
  return (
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
          {entrer}
        </button>
        <Link href="/contact#projet" className="btn-line min-h-[56px] bg-papier px-8 text-[19px]">
          {demarrer}
        </Link>
      </div>
    </div>
  );
}
