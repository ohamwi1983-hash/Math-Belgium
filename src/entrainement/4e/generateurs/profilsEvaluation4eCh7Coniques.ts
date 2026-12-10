/**
 * Profils d'instance (tirage équilibré des évaluations, `AdaptateurFeuilleExercices.profilInstance`)
 * des générateurs « cercles, paraboles, lieux » du chapitre 7 de 4e (« Géométrie analytique
 * plane », gen49–gen54). Décisions de l'utilisateur (`.claude/rules/feuilles-evaluations.md`,
 * « Tirage équilibré ») : par défaut une évaluation ne tire que des exercices COMPLETS ; les
 * paramètres neutres sont au choix du professeur (cases « Paramètres à inclure ») ; la série A fixe
 * la structure (forme) que reproduisent les autres séries.
 *
 * Mesures (5 000 tirages par variante, `scratchpad/refonte-4e-ch7b/mesure.txt`) :
 * - gen49 (centre dans [−4 ; 4]²) : abscisse du centre nulle ≈ 11 %, ordonnée nulle ≈ 11 % (le
 *   binôme se réduit à x² ou y², rien à soustraire). Rayon entier en lecture indirecte (triplet
 *   3-4-5) ≈ 12 % : n'abrège rien (R² entre directement dans l'équation) → pas un paramètre.
 * - gen50 : coefficient commun k = 1 ≈ 25 % (pas de division), centre à coordonnées entières
 *   (A et B pairs) ≈ 32 % en rayon rationnel, ≈ 24 % en irrationnel. L'équation représente
 *   toujours un cercle (r² > 0 par construction) : aucun verdict « est-ce un cercle ? » à filtrer.
 * - gen51 / gen52 (sommet dans [−3 ; 3]²) : abscisse du sommet nulle ≈ 14 %, ordonnée nulle
 *   ≈ 14 % — en gen52, la coordonnée du sommet le long de la variable au carré nulle supprime la
 *   complétion du carré (raccourci réel). gen52 : coefficient du carré a = 1 ≈ 25 % (pas de mise
 *   en évidence). L'orientation (axe vertical / horizontal) EST la variante.
 * - gen53 : aucun paramètre (foyer à 2 ou 4 carreaux de la directrice, angle de la grille) → pas
 *   de profil.
 * - gen54 : le nombre de points d'intersection est un VERDICT (et la variante choisie par le
 *   professeur) → jamais un cas particulier ; une équation finale incomplète l'est (10/12/2026). L'orientation de la parabole (droite-parabole, ≈ 50 / 50) change
 *   la substitution (en x ou en y) : c'est la `forme`, reproduite d'une série à l'autre.
 *
 * `calcul` est absent partout : toutes les valeurs sont exactes (rayons sous forme de racine), la
 * calculatrice n'apporte rien et n'est jamais indispensable.
 */
import type { ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceEquationCercle } from "../core/equationCercle.types";
import type { ExerciceEquationCercleDeveloppee } from "../core/equationCercleDeveloppee.types";
import type { ExerciceEquationParabole } from "../core/equationParabole.types";
import type { ExerciceEquationParaboleDeveloppee } from "../core/equationParaboleDeveloppee.types";
import type { ExerciceLieuxGeometriques } from "../core/lieuxGeometriques.types";

function cas(liste: (string | false)[]): string | null {
  const presents = liste.filter((c): c is string => !!c);
  return presents.length === 0 ? null : presents.join("+");
}

// ---------------------------------------------------------------------------------------------
// gen49 — équation d'un cercle lue sur un graphe
// ---------------------------------------------------------------------------------------------

/** Une case décochée impose la coordonnée du centre NULLE (binôme réduit à x² ou y²). */
export const PARAMETRES_CENTRE_CERCLE = [
  { id: "centre-abscisse-nulle", label: "Abscisse du centre non nulle" },
  { id: "centre-ordonnee-nulle", label: "Ordonnée du centre non nulle" },
];

export function profilEquationCercle(e: ExerciceEquationCercle): ProfilInstance {
  return { casParticulier: cas([e.centre.x === 0 && "centre-abscisse-nulle", e.centre.y === 0 && "centre-ordonnee-nulle"]) };
}

// ---------------------------------------------------------------------------------------------
// gen50 — centre et rayon depuis l'équation développée
// ---------------------------------------------------------------------------------------------

/** Coefficient commun k = 1 (aucune division) ; centre à coordonnées entières (aucune fraction
 * dans la complétion du carré). */
export const PARAMETRES_CERCLE_DEVELOPPE = [
  { id: "k-egal-1", label: "Coefficient commun de x² et y² différent de 1" },
  { id: "centre-entier", label: "Centre à coordonnées fractionnaires", variete: true },
];

export function profilEquationCercleDeveloppee(e: ExerciceEquationCercleDeveloppee): ProfilInstance {
  // « Est-ce un cercle ? » : centre entier par construction (un second membre nul l'exige) et
  // nature tirée au tiers — verdict, jamais cas particulier (audit 4e ch. 7, G12).
  if (e.variante === "est_ce_un_cercle") return { casParticulier: cas([e.k === 1 && "k-egal-1"]) };
  return { casParticulier: cas([e.k === 1 && "k-egal-1", Number.isInteger(e.centre.x) && Number.isInteger(e.centre.y) && "centre-entier"]) };
}

// ---------------------------------------------------------------------------------------------
// gen51 / gen52 — parabole (sommet S entier)
// ---------------------------------------------------------------------------------------------

export const PARAMETRES_SOMMET_PARABOLE = [
  { id: "sommet-abscisse-nulle", label: "Abscisse du sommet non nulle" },
  { id: "sommet-ordonnee-nulle", label: "Ordonnée du sommet non nulle" },
];

function marqueursSommet(sommet: { x: number; y: number }): (string | false)[] {
  return [sommet.x === 0 && "sommet-abscisse-nulle", sommet.y === 0 && "sommet-ordonnee-nulle"];
}

export function profilEquationParabole(e: ExerciceEquationParabole): ProfilInstance {
  return { casParticulier: cas(marqueursSommet(e.sommet)) };
}

/** gen52 : les deux coordonnées du sommet + le coefficient du carré (a = 1 : pas de mise en
 * évidence). */
export const PARAMETRES_PARABOLE_DEVELOPPEE = [...PARAMETRES_SOMMET_PARABOLE, { id: "a-egal-1", label: "Coefficient du carré différent de 1" }];

export function profilEquationParaboleDeveloppee(e: ExerciceEquationParaboleDeveloppee): ProfilInstance {
  return { casParticulier: cas([...marqueursSommet(e.sommet), e.a === 1 && "a-egal-1"]) };
}

// ---------------------------------------------------------------------------------------------
// gen54 — intersection de deux lieux
// ---------------------------------------------------------------------------------------------

/** Même libellé que gen1 (décision du professeur, 10/12/2026). */
export const LIBELLE_CAS_LIEUX_GEOMETRIQUES = "Inclure un cas particulier (équation incomplète : b = 0 ou c = 0)";

/** Cas particulier (décision du professeur, 10/12/2026) : l'équation finale est INCOMPLÈTE — deux
 * points communs avec un coefficient B ou C nul (mise en évidence, souvent x = 0, ou racine carrée au
 * lieu de Δ), ou droite parallèle à l'axe dont l'équation du 1er degré a C = 0 (0 est la solution).
 * Les variantes « aucun point » et « tangente » sont des verdicts nommés : jamais touchées. */
function equationIncomplete(e: ExerciceLieuxGeometriques): boolean {
  const { A, B, C } = e.quadratique;
  const nul = (v: number) => Math.abs(v) < 1e-7 * Math.max(1, Math.abs(A), Math.abs(B), Math.abs(C));
  if (nul(A)) return nul(C);
  return e.nombrePoints === 2 && (nul(B) || nul(C));
}

export function profilLieuxGeometriques(e: ExerciceLieuxGeometriques): ProfilInstance {
  const casParticulier = equationIncomplete(e) ? "equation-incomplete" : null;
  if (e.paire !== "droiteParabole") return { casParticulier };
  const parabole = e.lieu1.type === "parabole" ? e.lieu1 : e.lieu2;
  return { casParticulier, forme: parabole.type === "parabole" ? parabole.orientation : undefined };
}
