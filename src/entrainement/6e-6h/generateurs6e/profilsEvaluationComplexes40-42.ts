/**
 * Profils d'instance (tirage équilibré des évaluations, `AdaptateurFeuilleExercices.profilInstance`)
 * de 6gen40 (transformations du plan), 6gen41 (triangles) et 6gen42 (compléments) — chapitre 5 de 6e
 * « Nombres complexes ». Décisions de l'utilisateur (`.claude/rules/feuilles-evaluations.md`, section
 * « Tirage équilibré ») :
 * - `forme` = famille / sous-type de l'exercice : la série A fixe, question par question, le TYPE de
 *   transformation (6gen40), le cas de triangle (6gen41 : isocèle, rectangle, les deux, aucun ;
 *   alignés / perpendiculaires / ni l'un ni l'autre…) ou le sous-type (6gen42) — les autres séries
 *   reproduisent cette structure avec d'autres nombres ;
 * - leurs issues (isocèle ou non, cohérent ou non, parallèles ou non, |z′| = 1 ou non) sont des
 *   VERDICTS — jamais filtrés comme cas particuliers (mesures : voir le rapport du lot R3) ;
 * - cas particuliers FACULTATIFS (audit « exercices bidons », 10/12/2026 — ce sont les DONNÉES qui
 *   rendent une étape inutile, jamais l'issue) : 6gen40 rotation d'angle π (A_rotation,
 *   A_rotationTranslation : simple changement de signe) et z_B réel (B_produit : homothétie) ; 6gen41 E
 *   et 6gen42 E : segments parallèles aux axes (réponse lisible sur les coordonnées) ; 6gen42 B_argument /
 *   B_argumentPi : angle multiple de π/2 (lieu x = a ou y = b, lisible) ;
 * - `calcul` : valeurs exactes partout (affixes entières, angles remarquables, radicaux), SAUF
 *   6gen41 B (angles du triangle en degrés au dixième, loi des cosinus : calculatrice, 5 000 tirages
 *   sur 5 000) et 6gen42 E quand l'argument du rapport n'est pas un angle remarquable (« ni
 *   parallèles ni perpendiculaires », valeur approchée au centième). `calcul` est ABSENT pour 6gen40,
 *   dont toutes les instances sont exactes (un seul régime : aucune contrainte à appliquer).
 *   Revue des profils (24/11/2026, `exacte` seulement si la calculatrice donne la réponse) : plus de
 *   `'exacte'` pour 6gen41 A, C, D, E ni pour 6gen42 (sauf E « ni parallèles ni perpendiculaires »,
 *   où il sert au mode « calculatrice interdite » face aux instances `calculatrice`) — raisonnements
 *   que la calculatrice ne fait pas, tirés interdite ou autorisée.
 */
import type { ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceTransformationsPlan } from "../core6e/transformationsPlan.types";
import type { ExerciceTrianglesComplexes } from "../core6e/trianglesComplexes.types";
import type { ExerciceComplexesAvances, ExerciceComplexesE } from "../core6e/complexesAvances.types";
import { calculerArgument } from "./formeTrigonometrique/familleA";
import { ratioE } from "../moteur6e/verificationComplexesAvances";

// ---------------------------------------------------------------------------------------------
// 6gen40 — transformations du plan (`forme` = identifiant de variante du catalogue).
// ---------------------------------------------------------------------------------------------

export function formeTransformationsPlan(e: ExerciceTransformationsPlan): string {
  switch (e.famille) {
    case "A":
      return `A_${e.parametres.sousType}`;
    case "B":
      return `B_${e.sousType}`;
    case "C":
      return "C";
    case "D":
      return `D_${e.nature}`;
  }
}

export const LIBELLE_CAS_TRANSFORMATIONS_PLAN = "Inclure un cas particulier (rotation d'angle π, facteur z_B réel)";

const anglePi = (numerique: number) => Math.abs(Math.abs(numerique) - Math.PI) < 1e-9;

export function profilTransformationsPlan(e: ExerciceTransformationsPlan): ProfilInstance {
  const forme = formeTransformationsPlan(e);
  if (e.famille === "A" && (e.parametres.sousType === "rotation" || e.parametres.sousType === "rotationTranslation")) {
    return { casParticulier: anglePi(e.parametres.angle.numerique) ? "angle-pi" : null, forme };
  }
  if (e.famille === "B" && e.sousType === "produit") return { casParticulier: e.zB.b === 0 ? "facteur-reel" : null, forme };
  return { casParticulier: null, forme };
}

/** Segment [P ; Q] parallèle à un axe (horizontal ou vertical). */
const paralleleAxe = (p: { re: number; im: number }, q: { re: number; im: number }) => p.re === q.re || p.im === q.im;
const paralleleAxeAB = (p: { a: number; b: number }, q: { a: number; b: number }) => p.a === q.a || p.b === q.b;

export const LIBELLE_CAS_TRIANGLES_COMPLEXES = "Inclure un cas particulier (côtés parallèles aux axes : réponse lisible sur les coordonnées)";
export const LIBELLE_CAS_COMPLEXES_AVANCES =
  "Inclure un cas particulier (angle multiple de π/2 : demi-droite ou droite parallèle à un axe ; droites parallèles aux axes)";

// ---------------------------------------------------------------------------------------------
// 6gen41 — triangles et nombres complexes.
// ---------------------------------------------------------------------------------------------

/** A : les 4 cas de triangle ; B : toujours isocèle (la variante le fixe) ; C : A centre ou non ;
 * D : cohérent ou non ; E : alignés / perpendiculaires / ni l'un ni l'autre. */
export function formeTrianglesComplexes(e: ExerciceTrianglesComplexes): string {
  switch (e.famille) {
    case "A":
      return `A_${e.sousType}`;
    case "B":
      return "B";
    case "C":
      return `C_${e.equidistant ? "centre" : "nonCentre"}`;
    case "D":
      return `D_${e.coherent ? "coherent" : "incoherent"}`;
    case "E":
      return `E_${e.position}`;
  }
}

export function profilTrianglesComplexes(e: ExerciceTrianglesComplexes): ProfilInstance {
  if (e.famille === "B") return { casParticulier: null, calcul: "calculatrice", forme: formeTrianglesComplexes(e) };
  if (e.famille === "E") {
    const axes = paralleleAxe(e.A, e.B) && paralleleAxe(e.A, e.C);
    return { casParticulier: axes ? "segment-parallele-axe" : null, forme: formeTrianglesComplexes(e) };
  }
  return { casParticulier: null, forme: formeTrianglesComplexes(e) };
}

// ---------------------------------------------------------------------------------------------
// 6gen42 — compléments (lieux, équations à paramètre, parallélisme…).
// ---------------------------------------------------------------------------------------------

/** L'argument du rapport (z_D − z_C)/(z_B − z_A) est-il un angle remarquable ? (même test que
 * l'affichage du récapitulatif, `ui6e/formatComplexesAvances.ts::argumentLatexE`). */
export function argumentRemarquableE(e: ExerciceComplexesE): boolean {
  const r = ratioE(e);
  return calculerArgument(r.re, r.im).q !== 1e6;
}

export function formeComplexesAvances(e: ExerciceComplexesAvances): string {
  switch (e.famille) {
    case "A":
      return `A_n${e.n}`;
    case "B":
      return `B_${e.sousType}`;
    case "C":
      return "C";
    case "D":
      return `D_${e.sousType}`;
    case "E":
      return `E_${e.statut}`;
  }
}

export function profilComplexesAvances(e: ExerciceComplexesAvances): ProfilInstance {
  const forme = formeComplexesAvances(e);
  if (e.famille === "B" && (e.sousType === "argument" || e.sousType === "argumentPi") && e.theta) {
    const surAxe = Math.abs((2 * e.theta.numerique) / Math.PI - Math.round((2 * e.theta.numerique) / Math.PI)) < 1e-9;
    return { casParticulier: surAxe ? "angle-sur-axe" : null, forme };
  }
  if (e.famille !== "E") return { casParticulier: null, forme };
  const axes = paralleleAxeAB(e.zA, e.zB) && paralleleAxeAB(e.zC, e.zD) ? "segment-parallele-axe" : null;
  if (!argumentRemarquableE(e)) return { casParticulier: axes, calcul: "calculatrice", forme };
  // Parallèles / perpendiculaires : pas de `calcul` ; « aucun » à argument remarquable reste `exacte`.
  return e.statut === "aucun" ? { casParticulier: axes, calcul: "exacte", forme } : { casParticulier: axes, forme };
}
