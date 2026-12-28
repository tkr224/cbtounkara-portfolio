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
    if (i >= 0) return [38 + i * 71 + r * 22 + 32, 128 + r * 82];
  }
  return [400, 300];
};
const MOT = [..."DOIGTEE"];
const FRAPPES: [number, number, number][] = MOT.map((c, i) => [0.2 + i * 0.085, ...touche(c)]);
/** Le doigt du logo qui tape chaque lettre. */
const DOIGTS = [0, 3, 2, 1, 1, 0, 0];

/**
 * Les annonces qui flottent : [gauche, haut, largeur, profondeur, image].
 * Plus la profondeur est grande, plus l'annonce est proche et bouge vite.
 */
export const VOLS: [number, number, number, number, number][] = [
  [10, -96, 96, 40, 0],
  [250, -120, 84, 30, 2],
  [560, -112, 92, 36, 3],
  [745, 20, 92, 30, 5],
  [90, 40, 150, 90, 1],
  [330, 90, 160, 110, 8],
  [570, 30, 150, 80, 6],
  [600, 330, 160, 110, 9],
  [330, 372, 150, 90, 4],
  [190, 650, 150, 60, 8],
  [520, 660, 160, 70, 9],
];
/** Celles qui passent devant le point. */
export const DEVANT: [number, number, number, number, number][] = [
  [-120, 625, 210, 200, 3],
  [655, 670, 200, 220, 0],
  [410, -150, 150, 200, 6],
];
const eclate = (e: HTMLElement, v: (typeof VOLS)[number], s: number, i: number, part: number) => {
  const k = ou(p(s, 0.01 * i, 0.2 + 0.01 * i));
  const x = v[0] + v[2] / 2 - 400;
  const y = v[1] + v[2] * 0.625 - 300;
  pose(e, -x * (1 - k) + x * part, -y * (1 - k) + y * part, mix(0.1, 1, k), (i % 2 ? 1 : -1) * mix(24, 4, k), cl(k * 4) * (1 - part));
};

/** Les abonnements qui flottent autour du panneau : [gauche, haut, taille, profondeur, image]. */
export const ICONES: [number, number, number, number, number][] = [
  [-60, 40, 92, 60, 2],
  [-84, 420, 130, 150, 13],
  [230, -112, 96, 60, 4],
  [530, -130, 120, 130, 8],
  [764, 250, 90, 70, 19],
  [120, 600, 120, 90, 7],
  [560, 610, 130, 150, 15],
];

const DESSIN = "M150 385V135L490 385ZM150 345H190V385";
export { DESSIN };


/** Une scène : déplace ses pièces à l'instant `s` (0 à 1), rend la place du point (cadre 800 × 600). */
export type Scene = (s: number, q: Pieces) => XY;

export const SCENES: Scene[] = [
  // TrouveTout224 : des annonces partout, le point en choisit une, on écrit, on répond, c'est vendu.
  (s, q) => {
    q.vol?.forEach((e, i) => eclate(e, VOLS[i], s, i, i > 3 && i < 9 ? io(p(s, 0.36, 0.48)) : 0));
    q.devant?.forEach((e, i) => eclate(e, DEVANT[i], s, i + 4, 0));
    const a = ou(p(s, 0.38, 0.52));
    pose(q.ecran?.[0], 0, (1 - a) * 460, 1, 0, cl(a * 3));
    const b = back(p(s, 0.16, 0.26));
    const pris = cloche(s, 0.36, 0.44);
    pose(q.annonce?.[0], 0, 0, b * (1 + 0.14 * pris + 0.05 * cloche(s, 0.78, 0.86)), -4 * b, cl(b * 3));
    q.bulle?.forEach((e, i) => surgit(e, s, 0.52 + i * 0.12));
    const t = p(s, 0.74, 0.81);
    pose(q.vendu?.[0], 0, 0, mix(2.4, 1, t * t), mix(-22, -9, t), t);
    return sauts(s, [[0, 400, 300, 160], [0.12, 645, 24, 110], [0.2, 410, 84, 120], [0.28, 680, 324, 150], [0.37, 155, 196, 210], [0.52, 770, 330], [0.62, 770, 330, 24], [0.7, 740, 480, 90], [0.81, 250, 330, 0], [0.92, 330, 200]], 150);
  },
  // PassPay : refusé, puis le point appuie et tout s'allume.
  (s, q) => {
    pose(q.planche?.[0], 0, (1 - ou(p(s, 0, 0.14))) * 420, 1, 0, 1);
    const allume = (e: HTMLElement, d: number) => {
      const k = p(s, 0.46 + d * 0.045, 0.52 + d * 0.045);
      pose(e, 0, 0, 1 + 0.16 * Math.sin(k * Math.PI), 0, mix(0.3, 1, k));
      e.style.filter = k < 1 ? `grayscale(${1 - k})` : "none";
    };
    q.tuile?.forEach((e, i) => allume(e, Math.hypot((i % 5) - 2, Math.floor(i / 5) - 1.5)));
    q.icone?.forEach((e, i) => allume(e, 3.4 + (i % 3) * 0.7));
    const r = p(s, 0.12, 0.2);
    const o = s - 0.2;
    const chute = p(s, 0.33, 0.46);
    pose(q.refus?.[0], o > 0 ? 16 * Math.exp(-26 * o) * Math.sin(o * 150) : 0, (1 - ou(r)) * 60 + chute * chute * 900, back(r), chute * 38, cl(r * 4));
    const c = p(s, 0.68, 0.78);
    pose(q.paye?.[0], 0, (1 - ou(c)) * 90, back(c), 0, cl(c * 4));
    q.coche?.[0]?.style.setProperty("stroke-dashoffset", String(1 - p(s, 0.75, 0.84)));
    return sauts(s, [[0, 400, 300, 120], [0.12, 560, 90, 30], [0.22, 560, 90, 190], [0.33, 330, 172, 130], [0.46, 400, 270, 180], [0.66, 640, 200, 120], [0.84, 560, 452, 40], [0.92, 560, 440]], 120);
  },
  // KARAN : le cours se déchire, il en sort une fiche, un quiz et une carte que le K attrape.
  (s, q) => {
    q.signe?.forEach((e, i) => surgit(e, s, 0.02 + i * 0.03, 0.12, 60));
    const a = ou(p(s, 0, 0.14));
    const d = p(s, 0.22, 0.36);
    const o = s - 0.2;
    const secoue = o > 0 ? 6 * Math.exp(-18 * o) * Math.sin(o * 80) : 0;
    q.moitie?.forEach((e, i) => {
      const c = i ? 1 : -1;
      pose(e, -460 * (1 - a) + c * ou(d) * 90, d * d * 520, 1, -5 + secoue + c * d * 34, cl(a * 3) * (1 - p(s, 0.31, 0.37)));
    });
    const sort = (e: HTMLElement | undefined, t: number, dx: number, dy: number, rot: number) => {
      const k = p(s, t, t + 0.13);
      pose(e, dx * (1 - ou(k)), dy * (1 - ou(k)), Math.max(0.05, back(k)), mix(-40, rot, ou(k)), cl(k * 5));
    };
    sort(q.fiche?.[0], 0.27, -240, 30, 0);
    sort(q.quiz?.[0], 0.33, 30, 40, -7);
    // La carte part vers la main du K.
    const vers = p(s, 0.58, 0.68);
    const k0 = p(s, 0.38, 0.5);
    pose(q.carte?.[0], mix(-330 * (1 - ou(k0)) - 130, 0, io(vers)), mix(120, 0, io(vers)) - 130 * Math.sin(vers * Math.PI), back(k0) * mix(1.15, 1, vers), mix(10, -12, vers) + 360 * io(vers), cl(k0 * 5));
    const k = ou(p(s, 0.44, 0.58));
    const main = s > 0.6;
    const coups = [0.7, 0.8, 0.9].reduce((y, c) => y - 26 * cloche(s, c - 0.025, c + 0.035), 0);
    [q.salut?.[0], q.joie?.[0]].forEach((e, i) => {
      pose(e, 420 * (1 - k), coups - Math.abs(Math.sin(k * Math.PI * 2)) * 60 * (1 - k), 1, main ? Math.sin((s - 0.62) * 50) * 2.5 : 0, i === +!main ? cl(k * 4) : 0);
    });
    return sauts(s, [[0, 400, 300], [0.21, 130, 96, 70], [0.34, 370, 30, 120], [0.48, 370, 30, 60], [0.56, 480, 30, 130], [0.7, 690, 175, 130], [0.8, 700, 175, 130], [0.9, 690, 175, 60], [0.96, 695, 175]], 150);
  },
  // Carnet+ : le point est la pointe du stylo. Il écrit, tourne la page et dessine.
  (s, q) => {
    const a = ou(p(s, 0, 0.14));
    pose(q.feuille?.[0], 0, (1 - a) * 420, 1, 0, cl(a * 3));
    q.dessous?.forEach((e, i) => {
      const b = ou(p(s, 0.03 + i * 0.03, 0.2 + i * 0.03));
      pose(e, 0, (1 - b) * 420, 1, (i ? -5 : 4) * b, cl(b * 3));
    });
    q.outil?.forEach((e, i) => surgit(e, s, 0.1 + i * 0.06, 0.14, 120));
    const k1 = p(s, 0.17, 0.31);
    const k2 = p(s, 0.35, 0.47);
    const k3 = p(s, 0.63, 0.79);
    const k4 = p(s, 0.83, 0.93);
    const [l1, l2, l3] = q.ligne ?? [];
    [l1, l2, l3].forEach((l, i) => l && (l.style.clipPath = `inset(-20px ${100 - 100 * [k1, k2, k4][i]}% -20px -20px)`));
    surgit(q.puce?.[0], s, 0.4);
    const t = io(p(s, 0.51, 0.6));
    const page = q.page?.[0];
    if (page) {
      page.style.transform = `skewY(${-7 * Math.sin(t * Math.PI)}deg) scaleX(${1 - t})`;
      page.style.visibility = t < 1 ? "inherit" : "hidden";
    }
    const dessin = q.dessin?.[0] as unknown as SVGPathElement | undefined;
    dessin?.style.setProperty("stroke-dashoffset", String(1 - k3));
    const w1 = l1?.offsetWidth ?? 500;
    const w2 = l2?.offsetWidth ?? 440;
    const w3 = l3?.offsetWidth ?? 300;
    if (s < 0.17) return sauts(s, [[0, 400, 300], [0.17, 150, 236]], 120);
    if (s < 0.31) return [150 + w1 * k1, 236 + Math.sin(k1 * 46) * 12];
    if (s < 0.35) return sauts(s, [[0.31, 150 + w1, 236], [0.35, 150, 332]], 40);
    if (s < 0.47) return [150 + w2 * k2, 332 + Math.sin(k2 * 40) * 12];
    if (s < 0.51) return sauts(s, [[0.47, 150 + w2, 332], [0.51, 748, 470]], 40);
    if (s < 0.6) return [40 + 708 * (1 - t), 470 - 150 * Math.sin(t * Math.PI)];
    if (s < 0.63) return sauts(s, [[0.6, 40, 470], [0.63, 190, 435]], 30);
    if (s < 0.79 && dessin) {
      const l = Number(dessin.dataset.l ?? (dessin.dataset.l = String(dessin.getTotalLength())));
      const g = dessin.getPointAtLength(l * k3);
      return [40 + g.x, 50 + g.y];
    }
    if (s < 0.83) return sauts(s, [[0.79, 230, 435], [0.83, 440, 200]], 60);
    if (s < 0.93) return [440 + w3 * k4, 200 + Math.sin(k4 * 40) * 12];
    return sauts(s, [[0.93, 440 + w3, 200], [1, 640, 300]], 40);
  },
  // Près d'ici : un quartier vu du dessus. Le point marche, les pros s'allument sur son passage.
  (s, q) => {
    q.quartier?.forEach((e) => {
      const k = ou(p(s, 0, 0.2));
      pose(e, 0, 0, mix(1.35, 1, k), 0, cl(k * 2));
    });
    q.toit?.forEach((e, i) => surgit(e, s, 0.06 + i * 0.025, 0.12, 50));
    const k = p(s, 0.26, 0.66);
    // Moment où le point passe devant chaque pro : tresses, ongles, coupe, puis les petits.
    [0.66, 0.53, 0.45].forEach((t, i) => {
      const e = q.photo?.[i];
      if (!e) return;
      const v = p(s, 0.1 + i * 0.04, 0.2 + i * 0.04);
      const l = p(s, t - 0.03, t + 0.05);
      pose(e, 0, 0, back(v) * (mix(0.72, 1, back(l)) + (i ? 0 : 0.08 * cloche(s, 0.72, 0.8))), 0, cl(v * 4));
      e.style.filter = l < 1 ? `grayscale(${1 - l})` : "none";
    });
    q.pro?.forEach((e, i) => {
      const l = p(s, 0.3 + i * 0.05, 0.36 + i * 0.05);
      pose(e, 0, 0, back(p(s, 0.12 + i * 0.02, 0.22 + i * 0.02)) * (1 + 0.5 * Math.sin(l * Math.PI)));
      e.style.setProperty("--allume", String(l));
    });
    q.chemin?.[0]?.style.setProperty("stroke-dashoffset", String(1 - k));
    pose(q.depart?.[0], 0, 0, back(p(s, 0.18, 0.26)), 0, 1);
    q.bulle?.forEach((e, i) => surgit(e, s, 0.72 + i * 0.08));
    if (s < 0.26) return sauts(s, [[0, 400, 300], [0.22, 90, 540], [0.26, 90, 540]], 190);
    if (s < 0.66) {
      const d = k * 650;
      return d < 240 ? [90 + d, 540] : d < 480 ? [330, 540 - (d - 240)] : [330 + (d - 480), 300];
    }
    return sauts(s, [[0.66, 500, 300, 46], [0.76, 470, 300, 30], [0.84, 470, 300]]);
  },
  // Doigtée : le point tape le nom, les doigts du logo suivent, ses yeux aussi.
  (s, q) => {
    q.perdue?.forEach((e, i) => surgit(e, s, 0.03 + i * 0.03, 0.14, 90));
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
    const m = ou(p(s, 0.06, 0.2));
    q.doigt?.forEach((e, i) => {
      const d = DOIGTS.reduce((x, j, n) => (j === i ? Math.max(x, cl(1 - Math.abs(s - FRAPPES[n][0] - 0.012) / 0.04)) : x), 0);
      pose(e, 0, (1 - m) * 260 - Math.max(d, cloche(s, 0.8 + i * 0.02, 0.9 + i * 0.02)) * 34);
    });
    const n = FRAPPES.filter((f) => s >= f[0] - 0.005).length;
    q.lettre?.forEach((e, i) => surgit(e, s, i < n ? FRAPPES[i][0] : 2, 0.05, 20));
    const xy: XY = s < FRAPPES[6][0] ? sauts(s, [[0, 400, 300, 160], ...FRAPPES], 58) : sauts(s, [[FRAPPES[6][0], FRAPPES[6][1], FRAPPES[6][2], 90], [0.86, 640, 420]]);
    // Les yeux du o et du g regardent le point (repère du logo : 1 unité = 1,27 px).
    q.oeil?.forEach((e, i) => {
      const dx = xy[0] - (160 + (i ? 190.6 : 103.6) * 1.27);
      const dy = xy[1] - 46;
      const h = Math.hypot(dx, dy) || 1;
      e.style.transform = `translate(${(dx / h) * 6.4}px,${(dy / h) * 6.4}px)`;
    });
    return xy;
  },
];
