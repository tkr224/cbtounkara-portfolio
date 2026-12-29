/**
 * Les phrases entre deux projets. Le point sort les mots un par un, se pose et
 * devient le point final, puis il avale tout avant d'ouvrir le projet suivant.
 * Comme le reste du voyage, tout dépend d'un seul nombre : on peut reculer.
 */
import { cl, io, mix, ou, p } from "./scenes";

type Lettre = { e: HTMLElement; x: number; y: number; h: number; w: number; j: number; n: number; de: [number, number]; debut: number };
export type Phrase = { lettres: Lettre[]; mots: number; chemin: [number, number, number][]; fin: [number, number, number]; duree: number; portee: number };

/** Rebond franc : dépasse, puis revient. */
const rebond = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2);
/** Hasard fixe : la même lettre part toujours du même endroit. */
const hasard = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Lit la place de chaque lettre au repos, et le trajet du point. */
export function mesurePhrase(bloc: HTMLElement, W: number, H: number, origine: DOMRect): Phrase {
  const motsEl = [...bloc.querySelectorAll<HTMLElement>("[data-mot]")];
  const tous = [...bloc.querySelectorAll<HTMLElement>("[data-l]")];
  tous.forEach((e) => {
    e.style.transform = "none";
    e.style.clipPath = "none";
  });
  const N = motsEl.length;
  const pas = 1 / (N + 0.7);
  const chemin: Phrase["chemin"] = [[0, W / 2, H / 2]];
  const lettres: Lettre[] = [];
  let n = 0;
  motsEl.forEach((m, w) => {
    const r = m.getBoundingClientRect();
    const de = chemin[chemin.length - 1];
    const ls = [...m.querySelectorAll<HTMLElement>("[data-l]")];
    ls.forEach((e, j) => {
      const b = e.getBoundingClientRect();
      lettres.push({ e, x: b.left - origine.left + b.width / 2, y: b.top - origine.top + b.height / 2, h: b.height, w, j, n: n++, de: [de[1], de[2]], debut: (w + (j / Math.max(4, ls.length)) * 0.55) * pas });
    });
    chemin.push([(w + 0.85) * pas, r.right - origine.left, r.top - origine.top + r.height * 0.42]);
  });
  const f = bloc.querySelector<HTMLElement>("[data-fin]")!.getBoundingClientRect();
  const taille = parseFloat(getComputedStyle(bloc).fontSize);
  const rayon = taille * 0.092;
  chemin[chemin.length - 1][0] = Math.min(chemin[chemin.length - 1][0], 0.8);
  const fin: Phrase["fin"] = [f.left - origine.left + f.width / 2, f.bottom - origine.top - rayon, rayon];
  chemin.push([1, fin[0], fin[1]]);
  return { lettres, mots: N, chemin, fin, duree: pas * 1.25, portee: Math.max(...lettres.map((l) => Math.hypot(l.x - W / 2, l.y - H / 2))) };
}

/** Le point saute d'un mot à l'autre, en cloche. */
const trajet = (c: Phrase["chemin"], q: number, haut: number): [number, number] => {
  for (let i = 0; i < c.length - 1; i++) {
    if (q >= c[i + 1][0]) continue;
    const k = cl((q - c[i][0]) / (c[i + 1][0] - c[i][0]));
    return [mix(c[i][1], c[i + 1][1], k), mix(c[i][2], c[i + 1][2], k) - haut * 4 * k * (1 - k)];
  }
  const f = c[c.length - 1];
  return [f[1], f[2]];
};

/** Position d'une lettre : décalage, angle, échelle, opacité et volume. */
type Etat = { x: number; y: number; r?: number; sx?: number; sy?: number; o: number; avant?: string; coupe?: string };

/** Huit entrées, une par phrase : chacune annonce le projet qui suit. */
const ENTREES: ((k: number, l: Lettre) => Etat)[] = [
  // Vous avez une idée ? Les lettres jaillissent du point en spirale.
  (k, l) => {
    const e = ou(k);
    const a = (1 - e) * 2.6;
    const dx = (l.de[0] - l.x) * (1 - e);
    const dy = (l.de[1] - l.y) * (1 - e);
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a), r: -a, sx: mix(0.1, 1, rebond(k)), sy: mix(0.1, 1, rebond(k)), o: cl(k * 6) };
  },
  // Où l'on vend : des coups de tampon.
  (k, l) => {
    const c = k * k * k;
    const s = mix(3.4, 1, c) - 0.12 * Math.sin(p(k, 0.86, 1) * Math.PI);
    return { x: 0, y: (1 - c) * -l.h * 0.5, r: (1 - c) * (l.j % 2 ? 0.35 : -0.35), sx: s, sy: s, o: cl(k * 2.2) };
  },
  // Où l'on paie : des pièces qui tournent sur elles-mêmes.
  (k, l) => {
    const e = ou(k);
    return { x: 0, y: (1 - rebond(k)) * l.h * 1.1, o: cl(k * 5), avant: `perspective(900px) rotateY(${(1 - e) * 540}deg)` };
  },
  // Où l'on apprend : elles sautent et s'écrasent en retombant.
  (k, l) => {
    const v = cl(k / 0.72);
    const t = Math.sin(p(k, 0.7, 1) * Math.PI);
    return { x: (l.de[0] - l.x) * (1 - v) * 0.6, y: (l.de[1] - l.y) * (1 - v) * 0.6 - Math.sin(v * Math.PI) * l.h * 1.15 + t * l.h * 0.12, r: (1 - v) * (l.n % 2 ? 2.4 : -2.4), sx: mix(0.3, 1, v) + t * 0.22, sy: mix(0.3, 1, v) - t * 0.28, o: cl(k * 6) };
  },
  // Même sans internet : le point écrit, les lettres coulent derrière lui.
  (k, l) => {
    const e = ou(k);
    return { x: (1 - e) * -l.h * 0.18, y: Math.sin((1 - e) * 5 + l.n * 0.7) * l.h * 0.24 * (1 - e), r: (1 - e) * -0.3, sx: 1, sy: 1, o: k > 0 ? 1 : 0, coupe: e < 0.995 ? `inset(-30% ${100 - e * 130}% -30% -30%)` : "none" };
  },
  // Où l'on réserve : des épingles qui se plantent sur la carte.
  (k, l) => {
    const c = cl(k / 0.55);
    const o = p(k, 0.55, 1);
    const b = Math.sin(o * Math.PI * 3) * (1 - o);
    return { x: 0, y: -(1 - c * c) * l.h * 2.6, r: b * 0.3 * (l.n % 2 ? 1 : -1), sx: 1 + b * 0.12, sy: 1 - b * 0.18 + (1 - c) * 0.5, o: cl(k * 5) };
  },
  // Où l'on progresse : chaque lettre monte sa marche.
  (k, l) => {
    const m = Math.floor(k * 4) / 4;
    const g = Math.min(1, m + ou(cl((k * 4) % 1)) / 4);
    const e = k >= 1 ? 1 : g;
    return { x: 0, y: (1 - e) * l.h * 1.9, sx: 1, sy: 1 + 0.35 * Math.sin(cl((k * 4) % 1) * Math.PI) * (k < 1 ? 1 : 0), o: cl(k * 5) };
  },
  // Et vous : tout arrive de partout, du plus proche au plus loin.
  (k, l) => {
    const e = ou(k);
    const a = hasard(l.n) * Math.PI * 2;
    const d = l.h * mix(3, 6, hasard(l.n + 40)) * (1 - e);
    const s = mix(mix(0.2, 4.5, hasard(l.n + 80)), 1, e);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: (1 - e) * (hasard(l.n + 9) - 0.5) * 5, sx: s, sy: s, o: cl(k * 2.5) };
  },
];

/** Les sorties finissent toutes dans le point, par des chemins différents. */
type Sortie = "spirale" | "file" | "chute" | "claque";
const SORTIES: Sortie[] = ["spirale", "file", "chute", "spirale", "file", "claque", "chute", "spirale"];

/**
 * Dessine une phrase à l'instant `u` (0 à 1) et rend la place du point :
 * [x, y, rayon].
 */
export function dessinePhrase(f: Phrase, i: number, u: number, W: number, H: number, r: number): [number, number, number] {
  const q = p(u, 0.02, 0.46);
  const z = p(u, 0.66, 0.98);
  const genre = SORTIES[i];
  const n = f.lettres.length;

  // Le point : il sème les mots, se pose, puis revient au centre en grossissant.
  let [X, Y] = trajet(f.chemin, q, f.lettres[0].h * (i === 4 ? 0.08 : 0.5));
  let R = mix(mix(r, r * 0.62, p(q, 0, 0.12)), f.fin[2], io(p(q, 0.84, 1)));
  const pose = p(u, 0.46, 0.54);
  R *= 1 + 0.45 * Math.sin(pose * Math.PI);
  const file = genre === "file";
  if (z > 0) {
    const v = io(file ? p(z, 0.74, 1) : p(z, 0, 0.42));
    X = mix(f.fin[0], W / 2, v);
    Y = mix(f.fin[1], H / 2, v) - Math.sin(v * Math.PI) * H * 0.06;
    const gonfle = file ? p(z, 0.05, 0.7) : p(z, 0.25, 0.9);
    // À chaque lettre avalée, une petite gorgée.
    const gorgee = z < 0.95 ? 0.09 * Math.abs(Math.sin(gonfle * n * 0.9)) : 0;
    R = mix(f.fin[2], r * 1.5, io(gonfle)) * (1 + gorgee * Math.sin(gonfle * Math.PI));
    R = mix(R, r, p(z, 0.9, 1));
  }

  for (const l of f.lettres) {
    const k = p(q, l.debut, l.debut + f.duree);
    let s: Etat = ENTREES[i](k, l);
    let etire = "";
    if (z > 0) {
      const dx = X - l.x;
      const dy = Y - l.y;
      const dist = Math.hypot(dx, dy);
      // Les plus proches partent d'abord ; en file, elles se suivent.
      const ordre = file ? (n - 1 - l.n) / n : genre === "claque" ? l.w / f.mots : Math.min(1, dist / f.portee);
      const g = file ? p(z, ordre * 0.52, ordre * 0.52 + 0.24) : p(z, 0.05 + ordre * 0.34, 0.52 + ordre * 0.4);
      const e = g * g * (3 - 2 * g);
      const c = g * g;
      if (genre === "chute") {
        // La lettre lâche, tombe, puis le point la rattrape.
        const t = p(g, 0, 0.45);
        const m = p(g, 0.35, 1) ** 2;
        s = { x: dx * m, y: t * t * l.h * 1.7 * (1 - m) + dy * m, r: t * (l.n % 2 ? 0.9 : -0.9) * (1 - m * 0.4), sx: 1 - m, sy: 1 - m, o: m > 0.97 ? 0 : 1 };
      } else if (genre === "claque") {
        // Les mots se plient d'un coup et filent.
        s = { x: dx * c * g, y: dy * c * g - Math.sin(g * Math.PI) * l.h * 0.7, r: 0, sx: 1 - c * g, sy: 1 - c * g, o: g > 0.98 ? 0 : 1, avant: `perspective(800px) rotateX(${g * 260}deg)` };
      } else {
        const a = file ? Math.sin(g * Math.PI) * 0.5 : e * 3.8;
        const cx = dx - (dx * Math.cos(a) - dy * Math.sin(a)) * (1 - e);
        const cy = dy - (dx * Math.sin(a) + dy * Math.cos(a)) * (1 - e);
        s = { x: cx, y: cy - (file ? Math.sin(g * Math.PI) * l.h * 0.35 : 0), r: file ? 0 : a, sx: 1 - e * 0.96, sy: 1 - e * 0.96, o: g > 0.985 ? 0 : 1 };
      }
      // La vitesse étire la lettre vers le point, comme un élastique.
      const t = Math.sin(g * Math.PI) * (genre === "claque" ? 0.25 : 0.7);
      if (t > 0.01) {
        const an = Math.atan2(dy, dx);
        etire = `rotate(${an}rad) scale(${1 + t},${1 - t * 0.35}) rotate(${-an}rad) `;
      }
    }
    const st = l.e.style;
    st.opacity = String(s.o);
    st.clipPath = s.coupe ?? "none";
    st.transform = `translate3d(${s.x}px,${s.y}px,0) ${etire}${s.avant ?? ""} rotate(${s.r ?? 0}rad) scale(${s.sx ?? 1},${s.sy ?? 1})`;
  }
  return [X, Y, R];
}
