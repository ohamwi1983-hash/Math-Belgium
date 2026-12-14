/**
 * `64gen53` — « Interprétation géométrique d'un système » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen173` (5e (6h)) réduite à la famille du manuel 4h : synthèse 10
 * (positions relatives de trois plans : a. trois plans parallèles, b. deux plans seulement parallèles, c. plans non
 * parallèles) et synthèse 12 (interpréter les solutions) ; exercice 18 (« interpréter géométriquement »).
 * - Gardée : `troisPlans` (matrice échelonnée donnée : nature de l'intersection, puis position des trois plans parmi
 *   sept configurations — exactement celles des figures du manuel).
 * - Retirée : `deuxDroites` (deux droites du PLAN, par |A|) — hors du chapitre 4h (géométrie de l'espace, pas de
 *   déterminant).
 * Tirages identiques à l'original pour `troisPlans` (même graine, même instance). Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) lire la matrice échelonnée (donnée) : solution unique ⇒ un point ; une ligne « 0 = 0 » ⇒ une
 *   droite ; deux ⇒ un plan ; « 0 = k ≠ 0 » ⇒ aucun point commun ; 2) préciser la configuration en comparant les vecteurs
 *   normaux (a ; b ; c) : deux plans de normales proportionnelles sont parallèles (confondus si toute l'équation est
 *   proportionnelle).
 * - Pièges : « aucun point commun ⇒ plans parallèles » (ils peuvent se couper deux à deux suivant des droites
 *   parallèles) ; plans confondus pris pour parallèles distincts.
 * - Écrans : 2 (nature de l'intersection, configuration — choix).
 * - Aides : 1) la correspondance solutions ↔ figure ; 2) ce qu'il faut comparer dans l'instance (normales des plans),
 *   jamais le verdict.
 * - Vérification : choix (une tentative). La configuration est recalculée depuis les équations (`configurationPlans`,
 *   outil interne : aucun déterminant n'est montré à l'élève).
 */
import type { Mat } from "../../../5e-6h/generateurs56/communSystemes";
import { ent, entNonNul, parmi, produitMatVec, selonPoids } from "../../../5e-6h/generateurs56/communSystemes";

export type FamilleIS = "troisPlans";
export const CATALOGUE_VARIANTES: { id: FamilleIS; label: string }[] = [{ id: "troisPlans", label: "Trois plans de l'espace" }];

export type ConfigPlans = "point" | "droiteDistincts" | "droiteDeuxConfondus" | "plan" | "videDroitesParalleles" | "videDeuxParalleles" | "videTroisParalleles";

export interface ExerciceIS {
  famille: FamilleIS;
  config: ConfigPlans;
  /** Matrice du système (coefficients puis terme indépendant). */
  M: Mat;
}

const prop = (u: number[], v: number[]) => u.every((x, k) => x * v.find((y) => y !== 0)! === v[k] * u[v.findIndex((y) => y !== 0)]);
const parallelesCoef = (u: number[], v: number[]) => prop(u.slice(0, 3), v.slice(0, 3));

const ligne3 = () => [entNonNul(-4, 4), ent(-4, 4), ent(-4, 4)];
function troisPlans(): ExerciceIS {
  const config = selonPoids<ConfigPlans>(["point", "droiteDistincts", "droiteDeuxConfondus", "plan", "videDroitesParalleles", "videDeuxParalleles", "videTroisParalleles"], [22, 16, 10, 8, 18, 14, 12]);
  for (;;) {
    const s = [ent(-3, 3), ent(-3, 3), ent(-3, 3)];
    const L1 = ligne3();
    const L2 = ligne3();
    const L3 = ligne3();
    let A: Mat = [L1, L2, L3];
    let decal = [0, 0, 0];
    const k = parmi([-2, -1, 2, 3]);
    const k2 = parmi([-2, 2, 3]);
    switch (config) {
      case "point":
        break;
      case "droiteDistincts":
      case "videDroitesParalleles": {
        const p = parmi([-2, -1, 1, 2]);
        const q = parmi([-2, -1, 1, 2]);
        A[2] = L1.map((x, j) => p * x + q * L2[j]);
        if (config === "videDroitesParalleles") decal = [0, 0, entNonNul(-4, 4)];
        break;
      }
      case "droiteDeuxConfondus":
      case "videDeuxParalleles":
        A[1] = L1.map((x) => k * x);
        if (config === "videDeuxParalleles") decal = [0, entNonNul(-4, 4), 0];
        break;
      case "plan":
        A = [L1, L1.map((x) => k * x), L1.map((x) => k2 * x)];
        break;
      case "videTroisParalleles":
        A = [L1, L1.map((x) => k * x), L1.map((x) => k2 * x)];
        decal = Math.random() < 0.5 ? [0, entNonNul(-4, 4), entNonNul(-4, 4)] : [0, 0, entNonNul(-4, 4)];
        break;
    }
    const b = produitMatVec(A, s).map((x, i) => x + decal[i]);
    const M = A.map((l, i) => [...l, b[i]]);
    if (M.flat().some((x) => Math.abs(x) > 24) || A.some((l) => l.every((x) => x === 0))) continue;
    // La configuration tirée doit être EXACTEMENT celle-là (pas de parallélisme ou de confusion en plus).
    if (configurationPlans(M) !== config) continue;
    return { famille: "troisPlans", config, M };
  }
}

/** Configuration recalculée à partir des équations (ranges et parallélismes). */
export function configurationPlans(M: Mat): ConfigPlans {
  const par = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => parallelesCoef(M[i], M[j]));
  const conf = [[0, 1], [0, 2], [1, 2]].map(([i, j], k) => par[k] && prop(M[i], M[j]));
  const nPar = par.filter(Boolean).length;
  const A = M.map((l) => l.slice(0, 3));
  const d = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  if (d !== 0) return "point";
  if (nPar === 3) return conf.every(Boolean) ? "plan" : "videTroisParalleles";
  if (nPar === 1) return conf[par.findIndex(Boolean)] ? "droiteDeuxConfondus" : "videDeuxParalleles";
  // Aucune paire parallèle, |A| = 0 : droite commune ou droites parallèles deux à deux (selon la compatibilité).
  const rangAug = (() => {
    for (const cols of [[0, 1, 3], [0, 2, 3], [1, 2, 3]]) {
      const B = M.map((l) => cols.map((c) => l[c]));
      const dd = B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]);
      if (dd !== 0) return 3;
    }
    return 2;
  })();
  return rangAug === 3 ? "videDroitesParalleles" : "droiteDistincts";
}

export const construireAvecVarianteId = (_id: string): ExerciceIS => troisPlans();
export const genererExerciceIS = (): ExerciceIS => troisPlans();
