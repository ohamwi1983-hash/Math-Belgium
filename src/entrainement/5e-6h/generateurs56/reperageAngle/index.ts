import { parmi } from "../communTrigo56/outilsTrigo56";

/**
 * `56gen44` — « Repérer un angle sur le cercle par son sinus, son cosinus ou sa tangente » (5e (6h),
 * « Fonctions trigonométriques », point 5 `cercle-radian`, manuel ex. 1). Couche A : types et générateur.
 * LECTURE GRAPHIQUE sur le cercle (décision du professeur du 02/12/2026) : droite y = c, x = c ou (OT),
 * deux points du cercle, angle de référence par la calculatrice, deux mesures principales — jamais de
 * famille x + 2kπ ni de résolution d'équation (chapitre des équations trigonométriques).
 * Signe de c tiré à parts égales AVANT la valeur ; valeurs non remarquables (calculatrice).
 */

export type VarianteRA = "sinus" | "cosinus" | "tangente";
export type IdVarianteRA = VarianteRA;

export interface ExerciceRA {
  variante: VarianteRA;
  /** sin x = c, cos x = c ou tan x = c (deux décimales au plus). */
  c: number;
  positif: boolean;
  /** Angle de référence donné par la calculatrice : sin⁻¹ c, cos⁻¹ c ou tan⁻¹ c (radians). */
  alpha: number;
  /** Les deux mesures principales (dans ]−π ; π]), la première = alpha. */
  m1: number;
  m2: number;
  /** Quadrants des deux points (dans l'ordre de m1, m2). */
  q1: number;
  q2: number;
  cleCollecteur: string;
}

const VALEURS_SIN_COS = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];
const VALEURS_TAN = [0.2, 0.25, 0.3, 0.4, 0.6, 0.75, 0.8, 1.2, 1.5, 2];

export function construireAvecVarianteId(variante: IdVarianteRA): ExerciceRA {
  const positif = Math.random() < 0.5; // tiré AVANT la valeur
  const absC = parmi(variante === "tangente" ? VALEURS_TAN : VALEURS_SIN_COS);
  const c = positif ? absC : -absC;
  let alpha: number;
  let m2: number;
  let q1: number;
  let q2: number;
  if (variante === "sinus") {
    alpha = Math.asin(c);
    m2 = positif ? Math.PI - alpha : -Math.PI - alpha;
    [q1, q2] = positif ? [1, 2] : [4, 3];
  } else if (variante === "cosinus") {
    alpha = Math.acos(c);
    m2 = -alpha;
    [q1, q2] = positif ? [1, 4] : [2, 3];
  } else {
    alpha = Math.atan(c);
    m2 = positif ? alpha - Math.PI : alpha + Math.PI;
    [q1, q2] = positif ? [1, 3] : [4, 2];
  }
  return { variante, c, positif, alpha, m1: alpha, m2, q1, q2, cleCollecteur: `${variante}/${positif ? "pos" : "neg"}` };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteRA; label: string }[] = [
  { id: "sinus", label: "Sinus donné : droite horizontale" },
  { id: "cosinus", label: "Cosinus donné : droite verticale" },
  { id: "tangente", label: "Tangente donnée : droite (OT)" },
];

export function genererExerciceRA(): ExerciceRA {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
