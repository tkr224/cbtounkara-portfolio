/** Grille asymétrique des grandes cartes : grande / étroite décalée, étroite / grande décalée. */
export const STAGGER_LAYOUT = [
  { cell: "md:col-span-7", aspect: "aspect-[4/3]", sizes: "(min-width: 768px) 56vw, 92vw" },
  { cell: "md:col-span-5 md:mt-40", aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 40vw, 92vw" },
  { cell: "md:col-span-5", aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 40vw, 92vw" },
  { cell: "md:col-span-7 md:mt-40", aspect: "aspect-[4/3]", sizes: "(min-width: 768px) 56vw, 92vw" },
] as const;
