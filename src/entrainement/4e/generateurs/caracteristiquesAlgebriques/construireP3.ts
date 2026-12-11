import type { FactorisationP3 } from "../../core/caracteristiquesAlgebriques.types";

/**
 * Formes retenues pour `P3` (`racine_cubique`/`cube`, niveau 2) — la forme 1 (`A³x³±B³`) est
 * exclue : elle force algébriquement le côté "linéaire dérivé" à dégénérer en constante (voir
 * CLAUDE.md, section niveau 2 — le détail complet de cette exclusion).
 */
export type FormeP3 = "forme2" | "forme3" | "forme4";
export const FORMES_P3: FormeP3[] = ["forme2", "forme3", "forme4"];

export interface ResultatP3 {
  /** Coefficient directeur du côté linéaire (dérivé, sauf forme 2 où c'est `uLibre` tel quel). */
  u: number;
  /** Terme constant du côté linéaire — toujours dérivé, aux 3 formes. */
  v: number;
  factorisation: FactorisationP3;
}

/**
 * Développe `P3 = (px+q)³ + (ux+v)` et calcule `(u,v)` + la factorisation connue de `P3`, pour
 * l'une des 3 formes retenues. `(p,q)` est le côté ÉLEVÉ AU CUBE — `k` pour `racine_cubique`, `P1`
 * pour `cube` (le calcul est purement algébrique, générique aux deux familles : seul le rôle
 * physique de `(p,q)`/`(u,v)` diffère selon l'appelant, voir `construireNiveau2RacineCubique.ts`/
 * `construireNiveau2Cube.ts`). `uLibre` n'intervient QUE pour la forme 2 (seul degré de liberté
 * restant une fois `(p,q)` fixés) :
 * - forme 2 (`Ax³+Bx²+Cx`, mise en évidence simple) : `v=-q³` (`u` libre).
 * - forme 3 (`Ax³+Bx²`, mise en évidence simple) : `v=-q³`, `u=-3pq²`.
 * - forme 4 (`Ax³+Bx²+mAx+mB = (x²+m)(Ax+B)`, m ≥ 1 entier) : `u=mp³-3pq²`, `v=3mp²q-q³`.
 * Dans les 3 cas, `P3 = p³x³ + 3p²qx² + (3pq²+u)x + (q³+v)` — la CONSTANTE s'annule toujours
 * (formes 2/3/4 : `v` est toujours choisi pour ça), donnant `x` comme facteur commun SAUF pour la
 * forme 4, où le développement retombe au contraire sur `(x²+m)(p³x+3p²q)` (voir la vérification
 * complète, CLAUDE.md). `m` n'intervient QUE pour la forme 4 : « Élargir la forme » (décision du
 * professeur, 11/12/2026) — avec le seul `x² + 1`, il ne restait que 12 fonctions sans 0 pour zéro.
 * Même méthode pour tout m : groupement deux à deux, `x² + m` jamais nul (au programme de 4e).
 */
export function construireP3(forme: FormeP3, p: number, q: number, uLibre: number, m = 1): ResultatP3 {
  if (forme === "forme4") {
    const u = m * p * p * p - 3 * p * q * q;
    const v = 3 * m * p * p * q - q * q * q;
    return { u, v, factorisation: { type: "sansX", m, lineaire: { A: p * p * p, B: 3 * p * p * q } } };
  }

  const u = forme === "forme2" ? uLibre : -3 * p * q * q;
  const v = -(q * q * q);
  return { u, v, factorisation: { type: "avecX", quadratique: { A: p * p * p, B: 3 * p * p * q, C: 3 * p * q * q + u } } };
}

/** Bornes de lisibilité (audit du chapitre 3) — sans elles, le côté linéaire DÉRIVÉ `(u,v)` montait
 * jusqu'à |u| = 144 et |v| = 64 (ex. `(−3x−4)³ + 117x − 44`), et l'équation finale à factoriser
 * jusqu'à des coefficients de 148, alors que les autres familles restent sous |a| ≤ 4, |b| ≤ 6.
 * Constante ≤ 27 et coefficients ≤ 27 laissent passer `±3³` (cube naturel de la famille). Filtrage
 * par rejet côté appelant (~40 % des tirages passent) : les 3 formes et 1, 2 ou 3 zéros restent
 * représentés. */
const PENTE_LINEAIRE_MAX = 12;
const CONSTANTE_LINEAIRE_MAX = 27;
const COEFFICIENT_P3_MAX = 27;
/** Forme 4 élargie à `(x² + m)(Ax + B)` (11/12/2026) : bornes propres, un peu plus larges — le
 * groupement rend l'équation lisible même avec des coefficients plus grands (x³ + 3x² + 12x + 36 =
 * (x² + 12)(x + 3)), et il faut ≥ 100 énoncés distincts sur 300 par défaut (seule cette forme n'a pas
 * 0 pour zéro). Les quatre coefficients de l'équation `Ax³ + Bx² + mAx + mB = 0` sont bornés. */
export const M_FORME4_MAX = 12;
const PENTE_LINEAIRE_MAX_FORME4 = 20;
const CONSTANTE_LINEAIRE_MAX_FORME4 = 64;
const COEFFICIENT_P3_MAX_FORME4 = 96;

export function resultatP3Lisible({ u, v, factorisation }: ResultatP3): boolean {
  if (factorisation.type === "sansX") {
    const { A, B } = factorisation.lineaire;
    const m = factorisation.m;
    return (
      Math.abs(u) <= PENTE_LINEAIRE_MAX_FORME4 &&
      Math.abs(v) <= CONSTANTE_LINEAIRE_MAX_FORME4 &&
      [A, B, m * A, m * B].every((coefficient) => Math.abs(coefficient) <= COEFFICIENT_P3_MAX_FORME4)
    );
  }
  const coefficients = [factorisation.quadratique.A, factorisation.quadratique.B, factorisation.quadratique.C];
  return (
    Math.abs(u) <= PENTE_LINEAIRE_MAX &&
    Math.abs(v) <= CONSTANTE_LINEAIRE_MAX &&
    coefficients.every((coefficient) => Math.abs(coefficient) <= COEFFICIENT_P3_MAX)
  );
}
