/**
 * `56gen156` — « Plan et vecteur normal » (5e (6h), « Géométrie analytique de l'espace », vecteur normal ; manuel :
 * synthèses 13 et 14 (11.7, 11.8, 11.9), exploration 5, exercices 10 série 2 b–f, 11 et 16 k (plan médiateur)). Recopie 3D
 * de l'idée de gen46 ⁄ gen45 du 4e (droite par un point et un vecteur normal : a(x − x_A) + b(y − y_A) = 0) — dans
 * l'espace, c'est un PLAN qui a un vecteur normal. Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) trouver un vecteur normal : donné ; vecteur directeur d'une droite perpendiculaire au plan
 *   (synth. 17) ; normal d'un plan parallèle (synth. 16) ; le vecteur WX pour le plan médiateur de [WX] ; un vecteur
 *   orthogonal aux deux vecteurs directeurs (ex. 11 : n•u = 0 et n•v = 0) ; (2) P ∈ π ⟺ n•AP = 0 ⟺
 *   a(x − x_A) + b(y − y_A) + c(z − z_A) = 0 (11.8) ; (3) un point appartient au plan s'il vérifie l'équation.
 * - Pièges : (1) prendre un vecteur DIRECTEUR du plan pour un vecteur normal (ex. 2 a), le vecteur nul ; (2) signes
 *   de x − x_A, second membre ; plan médiateur : passer par W au lieu du milieu I ; (3) un seul membre calculé.
 * - Écrans : `pointNormal` 2 (équation, D ∈ π ? — tiré une fois sur deux) ; `perpendiculaireDroite` 2 (vecteur normal,
 *   équation) ; `parallelePlan` 2 (vecteur normal, équation) ; `mediateur` 3 (milieu I, vecteur normal, équation) ;
 *   `normalParam` 2 (vecteur normal d'un plan donné par des équations paramétriques, équation).
 * - Aides : 1) la propriété du cours (11.7 à 11.9) ; 2) appliquée à l'instance (composantes à utiliser, système n•u = 0,
 *   n•v = 0) — jamais l'équation ni le vecteur attendu.
 * - Vérification : vecteur normal = tout multiple non nul ; équation à un facteur près.
 */
import type { PlanE, V3 } from "../communAnalytique";
import { add, colineaires, cross, dot, entNonNul, maxAbs, milieu, mul, normaleDe, parmi, planPar, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../communAnalytique";

export type FamilleVN = "pointNormal" | "perpendiculaireDroite" | "parallelePlan" | "mediateur" | "normalParam";
export const CATALOGUE_VARIANTES: { id: FamilleVN; label: string }[] = [
  { id: "pointNormal", label: "Plan donné par un point et un vecteur normal" },
  { id: "perpendiculaireDroite", label: "Plan perpendiculaire à une droite" },
  { id: "parallelePlan", label: "Plan parallèle à un plan donné" },
  { id: "mediateur", label: "Plan médiateur d'un segment" },
  { id: "normalParam", label: "Vecteur normal d'un plan donné par des équations paramétriques" },
];

export interface ExerciceVN {
  famille: FamilleVN;
  A: V3;
  /** Vecteur normal attendu (tel que l'élève le trouve : donné, u de la droite, n′, WX, u × v réduit). */
  n: V3;
  plan: PlanE;
  /** Données : droite (B, u), plan π′, segment [WX], vecteurs directeurs u, v. */
  B: V3;
  u: V3;
  v: V3;
  plan2: PlanE;
  D: V3;
  dansPlan: boolean;
}

function construire(famille: FamilleVN): ExerciceVN {
  // Verdict tiré AVANT la boucle de rejet : sa fréquence reste ½ – ½.
  const verdictDans = Math.random() < 0.5;
  for (;;) {
    let A = pointAleatoire(5);
    const vide = v3(0, 0, 0);
    let n = vecteurEntier(6, 1);
    let B = vide;
    let u = vide;
    let v = vide;
    let plan2: PlanE = { n: vide, d: 0 };
    if (famille === "perpendiculaireDroite") {
      B = pointAleatoire(4);
      u = n;
    } else if (famille === "parallelePlan") {
      plan2 = { n, d: dot(n, A) + entNonNul(-9, 9) };
      if (Math.abs(plan2.d) > 30) continue;
    } else if (famille === "mediateur") {
      const W = pointAleatoire(4);
      const w = vecteurEntier(3, 1);
      const X = add(W, mul(w, parmi([2, 2, 1])));
      B = W;
      v = X;
      n = sub(X, W);
      A = milieu(W, X);
    } else if (famille === "normalParam") {
      u = vecteurEntier(4, 1);
      v = vecteurEntier(4, 1);
      if (colineaires(u, v)) continue;
      n = normaleDe(u, v);
      // Jamais un vecteur normal parallèle à un axe : l'exemple « 13/7 » serait alors une réponse juste.
      if (maxAbs(n) > 9 || [n.x, n.y, n.z].filter((c) => c === 0).length > 1) continue;
    }
    const plan = planPar(A, n);
    if (Math.abs(plan.d) > 60) continue;
    let D = A;
    let dansPlan = false;
    if (famille === "pointNormal") {
      dansPlan = verdictDans;
      const t = cross(n, vecteurEntier(2, 1));
      if (maxAbs(t) === 0 || maxAbs(t) > 8) continue;
      D = add(A, t);
      if (!dansPlan) D = add(D, [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][parmi([0, 1, 2])]);
      if (dansPlan !== Math.abs(dot(n, D) - plan.d) < 1e-9) continue;
      if (maxAbs(D) > 12) continue;
    }
    return { famille, A, n, plan, B, u, v, plan2, D, dansPlan };
  }
}

export function construireAvecVarianteId(id: string): ExerciceVN {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointNormal") as FamilleVN);
}
export function genererExerciceVN(): ExerciceVN {
  return construire(selonPoids<FamilleVN>(["pointNormal", "perpendiculaireDroite", "parallelePlan", "mediateur", "normalParam"], [25, 20, 15, 20, 20]));
}
