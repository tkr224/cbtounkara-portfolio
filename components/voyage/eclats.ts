/**
 * Les projets éparpillés de la version téléphone.
 * [image, centre x %, centre y %, largeur (% du petit côté), angle, profondeur, vertical ?]
 * Du plus loin au plus proche.
 */
type Eclat = [string, number, number, number, number, number, boolean];
export const ECLATS: Eclat[] = [
  ["serenite-spa", 5, 32, 28, 13, 0.25, false],
  ["groupe-nimba", 53, 15, 32, 5, 0.3, false],
  ["le-baobab", 52, 68, 34, -6, 0.35, false],
  ["fete-des-couleurs", 90, 42, 34, -11, 0.4, false],
  ["carnet-plus", 8, 82, 38, 12, 0.5, false],
  ["tt-station", 53, 35, 38, -5, 0.6, false],
  ["kora-festival", 22, 66, 42, 8, 0.75, false],
  ["passpay-mobile", 18, 47, 27, 7, 0.8, true],
  ["pres-dici-mobile", 82, 59, 28, -8, 0.85, true],
  ["trouvetout224", 25, 21, 48, -8, 1, false],
  ["karan-mobile", 82, 23, 28, 9, 1.05, true],
  ["dropbrief-mobile", 34, 85, 27, -6, 1.1, true],
  ["doigtee", 74, 80, 46, 7, 1.15, false],
];

/** Trois cassures différentes. Chaque morceau : son contour, et le sens où il s'écarte. */
type Morceau = { forme: string; dx: number; dy: number; r: number };
export const CASSURES: Morceau[][] = [
  [
    { forme: "polygon(0 0,58% 0,47% 34%,55% 47%,38% 100%,0 100%)", dx: -1, dy: 0.25, r: -5 },
    { forme: "polygon(58% 0,100% 0,100% 56%,55% 47%,47% 34%)", dx: 0.8, dy: -0.9, r: 7 },
    { forme: "polygon(100% 56%,100% 100%,38% 100%,55% 47%)", dx: 0.9, dy: 0.9, r: -4 },
  ],
  [
    { forme: "polygon(0 0,100% 0,100% 28%,63% 41%,49% 33%,0 60%)", dx: 0.2, dy: -1, r: 4 },
    { forme: "polygon(0 60%,49% 33%,63% 41%,57% 100%,0 100%)", dx: -0.9, dy: 0.7, r: -6 },
    { forme: "polygon(100% 28%,100% 100%,57% 100%,63% 41%)", dx: 1, dy: 0.5, r: 6 },
  ],
  [
    { forme: "polygon(0 0,34% 0,45% 52%,29% 63%,0 71%)", dx: -1, dy: -0.4, r: 6 },
    { forme: "polygon(34% 0,100% 0,100% 80%,45% 52%)", dx: 0.8, dy: -0.6, r: -5 },
    { forme: "polygon(0 71%,29% 63%,45% 52%,100% 80%,100% 100%,0 100%)", dx: 0.1, dy: 1, r: 3 },
  ],
];
