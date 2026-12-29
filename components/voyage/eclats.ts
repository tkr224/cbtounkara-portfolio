/**
 * Les projets suspendus de la version téléphone, du plus loin au plus proche.
 * [image, centre x %, centre y %, largeur (% du petit côté), bascule Y, angle, distance, vertical ?, lueur]
 * Distance 1 : juste devant nous. Plus elle est grande, plus le projet se perd dans le blanc.
 */
type Eclat = [string, number, number, number, number, number, number, boolean, string];
export const ECLATS: Eclat[] = [
  ["serenite-spa", 9, 33, 18, 28, -3, 3.4, false, "70 140 190"],
  ["fete-des-couleurs", 55, 29.5, 20, -20, 3, 3.2, false, "210 60 170"],
  ["le-baobab", 48, 64, 21, 18, -3, 3.1, false, "190 120 60"],
  ["groupe-nimba", 89, 51, 20, -30, 2, 3, false, "120 130 110"],
  ["carnet-plus", 57, 17.5, 21, 16, 2, 2.7, false, "40 130 110"],
  ["dropbrief-mobile", 47, 39.5, 14, 20, 3, 2.5, true, "43 71 224"],
  ["tt-station", 80, 40, 30, -22, 3, 2.1, false, "160 190 20"],
  ["passpay-mobile", 16, 47.5, 24, 22, -4, 1.75, true, "60 110 255"],
  ["kora-festival", 80, 62, 36, -18, 3, 1.65, false, "255 190 20"],
  ["pres-dici-mobile", 84, 22, 25, -20, 5, 1.55, true, "170 220 40"],
  ["trouvetout224", 27, 19, 45, 16, -4, 1.4, false, "30 150 70"],
  ["karan-mobile", 21, 70, 27, 18, -5, 1.35, true, "50 130 230"],
  ["doigtee", 70, 78, 44, -14, 3, 1.3, false, "60 120 240"],
];

/** Des poussières figées dans l'air : [x %, y %, taille, distance]. */
export const POUSSIERES: [number, number, number, number][] = [
  [35, 34, 9, 1.8],
  [68, 48, 6, 2.6],
  [32, 58, 13, 1.35],
  [63, 57, 7, 2.2],
  [92, 72, 10, 1.6],
  [6, 58, 7, 2.1],
  [40, 26, 6, 2.8],
  [97, 31, 12, 1.4],
  [44, 82, 9, 1.7],
  [70, 32, 5, 3],
];
