/**
 * `56gen155` — « Équations d'un plan » (5e (6h), « Géométrie analytique de l'espace », plans ; manuel : synthèses 5 à 7
 * et 11, exploration 3, exercice 10 série 1 a–c et série 2 a). NOUVEAU (l'équation d'un plan n'existe pas en 4e).
 * Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un plan est donné par un point et un couple de vecteurs directeurs NON parallèles (ou trois points
 *   non alignés : AB et AC) ; (2) équation vectorielle AP = λu + μv → système d'équations paramétriques ; (3) on élimine
 *   λ et μ (combinaisons, synth. 7) — ou, plus vite, le déterminant |x − x_A, x_u, x_v ; …| = 0 (synth. 11) — pour obtenir
 *   une équation cartésienne ax + by + cz = d ; (4) un point appartient au plan s'il vérifie l'équation.
 * - Pièges : (1) trois points alignés (ex. 10 série 2 a : vérifier d'abord), vecteurs pris dans le mauvais sens (sans
 *   effet) ; (2) un seul paramètre, un vecteur répété ; (3) signe « − » du cofacteur de la deuxième ligne, second membre
 *   oublié ; (4) conclure sans calculer.
 * - Écrans : `pointVecteurs` 2 (paramétriques, cartésienne) ; `troisPoints` 3 (AB, AC, cartésienne) ;
 *   `parametriquesVersCart` 2 (cartésienne, D appartient-il au plan ? — tiré une fois sur deux) ; `paralleleDroite` 2 (BC,
 *   cartésienne : plan par A parallèle à la droite BC et à un vecteur donné, ex. 10 série 1 c).
 * - Aides : 1) la méthode (élimination ou déterminant) ; 2) le déterminant posé pour l'instance — jamais l'équation.
 * - Vérification : équation jugée À UN FACTEUR PRÈS ; paramétriques : n'importe quel point du plan, n'importe quel couple
 *   de vecteurs directeurs non parallèles.
 */
import type { PlanE, V3 } from "../communAnalytique";
import { add, colineaires, dot, entNonNul, maxAbs, mul, normaleDe, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../communAnalytique";

export type FamilleEP = "pointVecteurs" | "troisPoints" | "parametriquesVersCart" | "paralleleDroite";
export const CATALOGUE_VARIANTES: { id: FamilleEP; label: string }[] = [
  { id: "pointVecteurs", label: "Plan donné par un point et deux vecteurs directeurs" },
  { id: "troisPoints", label: "Plan donné par trois points" },
  { id: "parametriquesVersCart", label: "Des équations paramétriques à l'équation cartésienne" },
  { id: "paralleleDroite", label: "Plan parallèle à une droite et à un vecteur" },
];

export interface ExerciceEP {
  famille: FamilleEP;
  A: V3;
  B: V3;
  C: V3;
  u: V3;
  v: V3;
  plan: PlanE;
  /** Point à tester (`parametriquesVersCart`). */
  D: V3;
  dansPlan: boolean;
}

function construire(famille: FamilleEP): ExerciceEP {
  // Verdict tiré AVANT la boucle de rejet : sa fréquence reste ½ – ½.
  const verdictDans = Math.random() < 0.5;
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
    } else if (famille === "paralleleDroite") {
      B = pointAleatoire(4);
      C = pointAleatoire(4);
      u = sub(C, B);
      v = vecteurEntier(3, 1);
    } else {
      u = vecteurEntier(4, 1);
      v = vecteurEntier(4, 1);
    }
    if (maxAbs(u) === 0 || maxAbs(v) === 0 || colineaires(u, v) || maxAbs(u) > 6 || maxAbs(v) > 6) continue;
    const n = normaleDe(u, v);
    if (maxAbs(n) > 9) continue;
    const plan = { n, d: dot(n, A) };
    if (Math.abs(plan.d) > 40) continue;
    if (famille === "paralleleDroite" && Math.abs(dot(n, sub(B, A))) < 1e-9) continue; // la droite BC n'est pas dans le plan
    let D = A;
    let dansPlan = false;
    if (famille === "parametriquesVersCart") {
      dansPlan = verdictDans;
      D = add(A, add(mul(u, parmi([-2, -1, 1, 2])), mul(v, parmi([-1, 1, 2]))));
      if (!dansPlan) {
        const i = parmi([0, 1, 2]);
        D = add(D, mul([v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][i], entNonNul(-2, 2)));
        if (Math.abs(dot(n, D) - plan.d) < 1e-9) continue;
      }
      if (maxAbs(D) > 12) continue;
    }
    return { famille, A, B, C, u, v, plan, D, dansPlan };
  }
}

export function construireAvecVarianteId(id: string): ExerciceEP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointVecteurs") as FamilleEP);
}
export function genererExerciceEP(): ExerciceEP {
  return construire(selonPoids<FamilleEP>(["pointVecteurs", "troisPoints", "parametriquesVersCart", "paralleleDroite"], [25, 30, 25, 20]));
}
