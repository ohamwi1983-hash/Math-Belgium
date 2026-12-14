// Copie 6e (4h) de `5e-6h/generateurs56/equationsPlan/index.ts` (64gen45 ← 56gen155, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen45` — « Équations d'un plan » (6e (4h), « Géométrie analytique de l'espace », équations d'un plan ; manuel 4h :
 * synthèse 3 (équation vectorielle AP = r·AB + s·AC, équations paramétriques, équation cartésienne ax + by + cz + d = 0 en
 * éliminant r et s), synthèse 5 (vecteur normal), synthèse 6 (tableau), exercices 4, 5 a, 11 série 1 a, b, d, e). Copie de
 * 56gen155 (5e (6h)). Paramètres du manuel : r et s, jamais λ et μ (`commun64/parametresManuel64.ts`). AUCUN déterminant :
 * le manuel 4h obtient l'équation cartésienne en éliminant r et s — ou par un vecteur normal (a ; b ; c), orthogonal aux
 * deux vecteurs directeurs (relation entre les composantes de vecteurs orthogonaux) : c'est la méthode des aides et du
 * corrigé de cette copie (56gen155 posait un déterminant, aide et leurre « cofacteur » retirés).
 *
 * Familles :
 * - `pointVecteurs` GARDÉE (ex. 11 série 1 e) ; `troisPoints` GARDÉE (ex. 4, 11 série 1 d) ; `parametriquesVersCart`
 *   GARDÉE (ex. 4 b : d'une forme à l'autre, puis un point appartient-il au plan ?) — tirages identiques à 56gen155 ;
 * - `paralleleAxe` AJUSTÉE à partir de `paralleleDroite` (RETIRÉE : plan parallèle à une droite BC et à un vecteur w,
 *   absent du manuel 4h) pour coller à l'ex. 11 série 1 a–b : « comprenant l'axe Ox et passant par P » (vecteurs
 *   directeurs : celui de l'axe et OP) ou « passant par A et B et parallèle à l'axe Oy » (AB et celui de l'axe) — mêmes
 *   écrans (composantes d'un vecteur, équation cartésienne) ;
 * - `pointsDuPlan` AJOUTÉE par petit ajustement de l'écran « D appartient-il au plan ? » (ex. 5 a : « α ≡ 3x + 2y − 5z = −4 ;
 *   A d'abscisse 3 et d'ordonnée 1, B d'ordonnée 4 et de cote 1, C d'abscisse −5 et de cote 3 ») : on remplace les deux
 *   coordonnées connues dans l'équation et on calcule la troisième — trois écrans, un par point.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un plan est donné par un point et deux vecteurs directeurs NON parallèles (ou trois points non
 *   alignés : AB et AC) ; (2) équation vectorielle AP = r·u + s·v → système d'équations paramétriques ; (3) on élimine r et s
 *   — ou on cherche un vecteur normal n(a ; b ; c) avec a·x_u + b·y_u + c·z_u = 0 et a·x_v + b·y_v + c·z_v = 0 — pour obtenir
 *   une équation cartésienne ax + by + cz = d ; (4) un point appartient au plan s'il vérifie l'équation ; une coordonnée
 *   inconnue se calcule en remplaçant les deux autres.
 * - Pièges : (1) trois points alignés (vérifier d'abord), vecteurs pris dans le mauvais sens (sans effet) ; (2) un seul
 *   paramètre, un vecteur répété ; (3) vecteur DIRECTEUR pris pour un vecteur normal, second membre oublié ; (4) conclure
 *   sans calculer, signe en changeant de membre.
 * - Écrans : `pointVecteurs` 2 (paramétriques, cartésienne) ; `troisPoints` 3 (AB, AC, cartésienne) ;
 *   `parametriquesVersCart` 2 (cartésienne, D appartient-il au plan ? — tiré une fois sur deux) ; `paralleleAxe` 2 (OP ou AB,
 *   cartésienne) ; `pointsDuPlan` 3 (une coordonnée de A, de B, de C).
 * - Aides : 1) la méthode (élimination ou vecteur normal) ; 2) le système posé pour l'instance — jamais l'équation.
 * - Vérification : équation jugée À UN FACTEUR PRÈS ; paramétriques : n'importe quel point du plan, n'importe quel couple
 *   de vecteurs directeurs non parallèles (paramètres r et s, ou d'autres lettres).
 */
import type { PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, colineaires, dot, ent, entNonNul, maxAbs, mul, normaleDe, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleEP64 = "pointVecteurs" | "troisPoints" | "parametriquesVersCart" | "paralleleAxe" | "pointsDuPlan";
export const CATALOGUE_VARIANTES: { id: FamilleEP64; label: string }[] = [
  { id: "pointVecteurs", label: "Plan donné par un point et deux vecteurs directeurs" },
  { id: "troisPoints", label: "Plan donné par trois points" },
  { id: "parametriquesVersCart", label: "Des équations paramétriques à l'équation cartésienne" },
  { id: "paralleleAxe", label: "Plan qui contient un axe ou qui lui est parallèle" },
  { id: "pointsDuPlan", label: "Points d'un plan dont on connaît deux coordonnées" },
];

export interface ExerciceEP64 {
  famille: FamilleEP64;
  A: V3;
  B: V3;
  C: V3;
  u: V3;
  v: V3;
  plan: PlanE;
  /** Point à tester (`parametriquesVersCart`). */
  D: V3;
  dansPlan: boolean;
  /** `paralleleAxe` : axe (0 : Ox, 1 : Oy, 2 : Oz) ; « contient » l'axe (A = O, B = P) ou lui est « parallèle » (par A et B). */
  axe: number;
  formeAxe: "contient" | "parallele";
  /** `pointsDuPlan` : les points A, B, C du plan et la coordonnée inconnue de chacun (2 : z, 0 : x, 1 : y). */
  points: V3[];
}

/** Coordonnée cherchée pour A, B, C (comme l'ex. 5 a : la cote de A, l'abscisse de B, l'ordonnée de C). */
export const INCONNUES_POINTS = [2, 0, 1];
const E_AXES = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)];

function construire(famille: FamilleEP64): ExerciceEP64 {
  // Verdict tiré AVANT la boucle de rejet : sa fréquence reste ½ – ½.
  const verdictDans = Math.random() < 0.5;
  const vide = v3(0, 0, 0);
  const extra = { axe: 0, formeAxe: "contient" as "contient" | "parallele", points: [] as V3[] };
  if (famille === "pointsDuPlan") {
    for (;;) {
      const n = vecteurEntier(5, 0);
      const P0 = pointAleatoire(4);
      const d = dot(n, P0);
      if (Math.abs(d) > 40) continue;
      const points: V3[] = [];
      for (const k of INCONNUES_POINTS) {
        for (let essai = 0; essai < 200; essai++) {
          const c = [ent(-5, 5), ent(-5, 5), ent(-5, 5)];
          const reste = d - [0, 1, 2].reduce((s, i) => (i === k ? s : s + [n.x, n.y, n.z][i] * c[i]), 0);
          const nk = [n.x, n.y, n.z][k];
          if (reste % nk !== 0 || Math.abs(reste / nk) > 9) continue;
          c[k] = reste / nk + 0;
          points.push(v3(c[0], c[1], c[2]));
          break;
        }
      }
      if (points.length !== 3) continue;
      return { famille, A: points[0], B: points[1], C: points[2], u: vide, v: vide, plan: { n, d }, D: vide, dansPlan: false, ...extra, points };
    }
  }
  if (famille === "paralleleAxe") {
    const axe = parmi([0, 1, 2]);
    const formeAxe = Math.random() < 0.5 ? "contient" : "parallele";
    const e = E_AXES[axe];
    for (;;) {
      const A = formeAxe === "contient" ? vide : pointAleatoire(4);
      const B = pointAleatoire(4);
      const w = sub(B, A);
      if (maxAbs(w) === 0 || colineaires(w, e) || maxAbs(w) > 7) continue;
      const u = formeAxe === "contient" ? e : w;
      const v = formeAxe === "contient" ? w : e;
      const n = normaleDe(u, v);
      const plan = { n, d: dot(n, A) };
      if (maxAbs(n) > 9 || Math.abs(plan.d) > 40) continue;
      return { famille, A, B, C: vide, u, v, plan, D: vide, dansPlan: false, axe, formeAxe, points: [] };
    }
  }
  for (;;) {
    const A = pointAleatoire(4);
    let B = A;
    let C = A;
    let u: V3;
    let v: V3;
    if (famille === "troisPoints") {
      B = pointAleatoire(4);
      C = pointAleatoire(4);
      u = sub(B, A);
      v = sub(C, A);
    } else {
      u = vecteurEntier(4, 1);
      v = vecteurEntier(4, 1);
    }
    if (maxAbs(u) === 0 || maxAbs(v) === 0 || colineaires(u, v) || maxAbs(u) > 6 || maxAbs(v) > 6) continue;
    const n = normaleDe(u, v);
    if (maxAbs(n) > 9) continue;
    const plan = { n, d: dot(n, A) };
    if (Math.abs(plan.d) > 40) continue;
    let D = A;
    let dansPlan = false;
    if (famille === "parametriquesVersCart") {
      dansPlan = verdictDans;
      D = add(A, add(mul(u, parmi([-2, -1, 1, 2])), mul(v, parmi([-1, 1, 2]))));
      if (!dansPlan) {
        const i = parmi([0, 1, 2]);
        D = add(D, mul(E_AXES[i], entNonNul(-2, 2)));
        if (Math.abs(dot(n, D) - plan.d) < 1e-9) continue;
      }
      if (maxAbs(D) > 12) continue;
    }
    return { famille, A, B, C, u, v, plan, D, dansPlan, ...extra };
  }
}

export function construireAvecVarianteId(id: string): ExerciceEP64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointVecteurs") as FamilleEP64);
}
export function genererExerciceEP64(): ExerciceEP64 {
  return construire(selonPoids<FamilleEP64>(["pointVecteurs", "troisPoints", "parametriquesVersCart", "paralleleAxe", "pointsDuPlan"], [20, 25, 20, 15, 20]));
}
