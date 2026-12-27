/**
 * Creative Lab : expérimentations (3D, animations, concepts d'interfaces,
 * prototypes, projets perso).
 *
 * Pour remplir un emplacement, ajoutez un objet à LAB_ITEMS. Les emplacements
 * restants s'affichent vides, jusqu'à LAB_SLOTS au total.
 */

import type { Localized } from "./projects";

export type LabCategory = "3d" | "motion" | "interface" | "prototype" | "personal";

export type LabItem = {
  title: Localized;
  category: LabCategory;
  /** Image ou vidéo courte dans /public/lab. */
  media: string;
  /** Lien facultatif (démo en ligne, CodePen, vidéo…). */
  url?: string;
};

export const LAB_ITEMS: LabItem[] = [];

export const LAB_SLOTS = 6;

/** Catégorie suggérée pour chaque emplacement vide, dans l'ordre. */
export const LAB_SLOT_HINTS: LabCategory[] = ["3d", "motion", "interface", "prototype", "personal", "3d"];
