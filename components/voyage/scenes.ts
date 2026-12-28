/**
 * Le mouvement du voyage. Tout dépend d'un seul nombre, la position dans le
 * défilement : on peut donc avancer, reculer ou s'arrêter n'importe où.
 */

export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const p = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const ou = (x: number) => 1 - (1 - x) ** 4;
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Arrivée avec un léger rebond. */
const back = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
const cloche = (t: number, a: number, b: number) => Math.sin(p(t, a, b) * Math.PI);

type XY = [number, number];
/** Sauts d'un appui à l'autre : [instant, x, y, hauteur du saut suivant]. */
function sauts(s: number, l: [number, number, number, number?][], h = 90): XY {
  for (let i = 0; i < l.length - 1; i++) {
    const [a, x, y, haut] = l[i];
    const [b, X, Y] = l[i + 1];
    if (s < b) {
      const k = cl((s - a) / (b - a));
      return [mix(x, X, k), mix(y, Y, k) - (haut ?? h) * 4 * k * (1 - k)];
    }
  }
  const fin = l[l.length - 1];
  return [fin[1], fin[2]];
}

/** Les éléments d'une scène, retrouvés par leur attribut data-k. */
export type Pieces = Record<string, HTMLElement[]>;
const pose = (e: HTMLElement | undefined, x = 0, y = 0, k = 1, r = 0, o = 1) => {
  if (!e) return;
  e.style.transform = `translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${Math.max(0, k)})`;
  e.style.opacity = String(o);
};
const surgit = (e: HTMLElement | undefined, s: number, a: number, duree = 0.09, y = 30) => {
  const k = p(s, a, a + duree);
  pose(e, 0, (1 - ou(k)) * y, back(k), 0, cl(k * 4));
};

export const LETTRES = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"];
const touche = (c: string): XY => {
  for (let r = 0; r < 3; r++) {
    const i = LETTRES[r].indexOf(c);
    if (i >= 0) return [38 + i * 71 + r * 22 + 32, 150 + r * 82];
  }
  return [400, 300];
};
const MOT = [..."DOIGTEE"];
const FRAPPES: [number, number, number][] = MOT.map((c, i) => [0.2 + i * 0.085, ...touche(c)]);

/** Une scène : déplace ses pièces à l'instant `s` (0 à 1), rend la place du point (cadre 800 × 600). */
export type Scene = (s: number, q: Pieces) => XY;

export const SCENES: Scene[] = [
  // TrouveTout224 : on écrit, on répond, c'est vendu.
  (s, q) => {
    const a = ou(p(s, 0, 0.16));
    pose(q.ecran?.[0], 0, (1 - a) * 420, 1, 0, cl(a * 3));
    const b = ou(p(s, 0.08, 0.24));
    pose(q.annonce?.[0], -260 * (1 - b), 60 * (1 - b), 1 + 0.05 * cloche(s, 0.72, 0.8), -4 * b, cl(b * 3));
    q.bulle?.forEach((e, i) => surgit(e, s, 0.32 + i * 0.16));
    const t = p(s, 0.68, 0.76);
    pose(q.vendu?.[0], 0, 0, mix(2.4, 1, t * t), mix(-22, -9, t), t);
    return sauts(s, [[0, 400, 300], [0.3, 770, 330], [0.46, 770, 330, 24], [0.62, 740, 480, 90], [0.76, 250, 330, 0], [0.88, 330, 200]], 150);
  },
  // PassPay : le point appuie, l'onde allume tous les abonnements.
  (s, q) => {
    pose(q.planche?.[0], 0, (1 - ou(p(s, 0, 0.16))) * 420, 1, 0, 1);
    q.tuile?.forEach((e, i) => {
      const d = Math.hypot((i % 5) - 2, Math.floor(i / 5) - 1.5);
      const k = p(s, 0.36 + d * 0.05, 0.42 + d * 0.05);
      pose(e, 0, 0, 1 + 0.14 * Math.sin(k * Math.PI), 0, mix(0.35, 1, k));
      e.style.filter = k < 1 ? `grayscale(${1 - k})` : "none";
    });
    const c = p(s, 0.6, 0.72);
    pose(q.paye?.[0], 0, (1 - ou(c)) * 90, back(c), 0, cl(c * 4));
    q.coche?.[0]?.style.setProperty("stroke-dashoffset", String(1 - p(s, 0.68, 0.78)));
    return sauts(s, [[0, 400, 300, 200], [0.36, 400, 270, 180], [0.6, 640, 200, 120], [0.8, 560, 452, 40], [0.9, 560, 440]], 120);
  },
  // KARAN : le cours devient une fiche, et le K jongle avec le point.
  (s, q) => {
    const a = ou(p(s, 0, 0.16));
    const o = s - 0.26;
    pose(q.cours?.[0], -420 * (1 - a), 0, 1, -7 + (o > 0 ? 7 * Math.exp(-14 * o) * Math.sin(o * 60) : 0), cl(a * 3));
    q.fleche?.[0]?.style.setProperty("stroke-dashoffset", String(1 - p(s, 0.3, 0.4)));
    const f = p(s, 0.36, 0.5);
    pose(q.fiche?.[0], 0, (1 - back(f)) * 520, 1, 0, cl(f * 5));
    const k = ou(p(s, 0.44, 0.58));
    const joie = s > 0.6;
    const coups = [0.62, 0.72, 0.82].reduce((y, d) => y - 26 * cloche(s, d - 0.025, d + 0.035), 0);
    [q.salut?.[0], q.joie?.[0]].forEach((e, i) => {
      pose(e, 420 * (1 - k), coups - Math.abs(Math.sin(k * Math.PI * 2)) * 50 * (1 - k), 1, joie ? Math.sin((s - 0.62) * 62) * 3 : 0, i === +joie ? cl(k * 4) : 0);
    });
    return sauts(s, [[0, 400, 300], [0.26, 150, 118], [0.36, 230, 210, 60], [0.48, 440, 30, 90], [0.62, 690, 175, 130], [0.72, 700, 175, 130], [0.82, 690, 175, 130], [0.92, 695, 175]], 150);
  },
  // Carnet+ : le point est la pointe du stylo.
  (s, q) => {
    const a = ou(p(s, 0, 0.16));
    pose(q.feuille?.[0], 0, (1 - a) * 420, 1, 0, cl(a * 3));
    const k1 = p(s, 0.22, 0.48);
    const k2 = p(s, 0.54, 0.76);
    const [l1, l2] = q.ligne ?? [];
    if (l1) l1.style.clipPath = `inset(-20px ${100 - 100 * k1}% -20px -20px)`;
    if (l2) l2.style.clipPath = `inset(-20px ${100 - 100 * k2}% -20px -20px)`;
    surgit(q.puce?.[0], s, 0.5);
    const w1 = l1?.offsetWidth ?? 500;
    const w2 = l2?.offsetWidth ?? 440;
    if (s < 0.22) return sauts(s, [[0, 400, 300], [0.22, 150, 236]], 120);
    if (s < 0.48) return [150 + w1 * k1, 236 + Math.sin(k1 * 46) * 12];
    if (s < 0.54) return sauts(s, [[0.48, 150 + w1, 236], [0.54, 150, 332]], 40);
    if (s < 0.76) return [150 + w2 * k2, 332 + Math.sin(k2 * 40) * 12];
    return sauts(s, [[0.76, 150 + w2, 332], [0.9, 150 + w2 + 30, 420]], 70);
  },
  // Près d'ici : le point marche jusqu'à la coiffeuse.
  (s, q) => {
    q.photo?.forEach((e, i) => surgit(e, s, 0.12 + i * 0.05));
    const m = q.photo?.[0];
    if (m && s > 0.62) pose(m, 0, 0, 1 + 0.1 * back(p(s, 0.62, 0.72)), 0, 1);
    const k = p(s, 0.28, 0.62);
    q.chemin?.[0]?.style.setProperty("stroke-dashoffset", String(1 - k));
    pose(q.depart?.[0], 0, 0, back(p(s, 0.2, 0.28)), 0, 1);
    q.bulle?.forEach((e, i) => surgit(e, s, 0.68 + i * 0.09));
    if (s < 0.28) return sauts(s, [[0, 400, 300], [0.24, 90, 540], [0.28, 90, 540]], 190);
    if (s < 0.62) {
      const d = k * 650;
      return d < 240 ? [90 + d, 540] : d < 480 ? [330, 540 - (d - 240)] : [330 + (d - 480), 300];
    }
    return sauts(s, [[0.62, 500, 300, 46], [0.72, 470, 300, 30], [0.8, 470, 300]]);
  },
  // Doigtée : le point tape le nom, les touches s'enfoncent.
  (s, q) => {
    q.touche?.forEach((e, i) => {
      const c = e.textContent ?? "";
      const n = i < 10 ? i : i < 20 ? i - 10 : i - 20;
      const v = p(s, 0.02 + n * 0.008, 0.16 + n * 0.008);
      let d = 0;
      MOT.forEach((l, j) => {
        if (l === c) d = Math.max(d, cl(1 - Math.abs(s - FRAPPES[j][0] - 0.012) / 0.035));
      });
      d = Math.max(d, cloche(s, 0.8 + n * 0.006, 0.9 + n * 0.006));
      pose(e, 0, (1 - ou(v)) * 420 + d * 7, 1, 0, cl(v * 4));
      e.style.setProperty("--appui", String(d));
    });
    const n = FRAPPES.filter((f) => s >= f[0] - 0.005).length;
    q.lettre?.forEach((e, i) => surgit(e, s, i < n ? FRAPPES[i][0] : 2, 0.05, 20));
    return s < FRAPPES[6][0] ? sauts(s, [[0, 400, 300, 160], ...FRAPPES], 58) : sauts(s, [[FRAPPES[6][0], FRAPPES[6][1], FRAPPES[6][2], 90], [0.86, 640, 420]]);
  },
];
