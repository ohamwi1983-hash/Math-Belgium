/**
 * Profils d'instance et groupes « à verdict » (tirage équilibré des évaluations) des générateurs
 * 6gen1–6gen5 du chapitre 1 de 6e (« Fonctions réciproques & cyclométriques ») — lot E de l'audit
 * du chapitre. Règles : `.claude/rules/feuilles-evaluations.md`, section « Tirage équilibré ».
 *
 * - `forme` = type de question reproduit d'une série à l'autre (famille ou variante, plus le
 *   sous-type structurel), JAMAIS le verdict : ni « injective ? » (6gen1 : e) toujours injective et
 *   f) jamais forment une seule forme, a) et c) sont injectives une fois sur deux), ni « existe ? »
 *   (6gen2), ni l'issue du tri des candidates (6gen3), ni la parité ou les extremums (6gen5).
 * - Cas particulier (décision de l'utilisateur, audit V3) : 6gen3 « aucune solution » réglée en une
 *   ligne (variante 3, a(x − h)² égal à un négatif). L'ensemble vide obtenu APRÈS le rejet des
 *   candidates (variantes 2 et 4) est l'issue de l'écran « À accepter / À rejeter » : un verdict,
 *   jamais filtré.
 * - Groupes à verdict (décisions V1, V2) : 6gen1 `groupe_injectivite` (e toujours injective, f
 *   jamais : le nom de la variante donne le verdict ; a et c, injectives une fois sur deux, restent à
 *   part — dans le groupe, leur tirage interne ramenait « B ≠ A » à 20 plans sur 30), 6gen2
 *   `groupe_existence_arc_trig` et `groupe_existence_trig_arc` (le nom de la variante dit
 *   « existe » ou « n'existe pas » ; « existe » doublé dans le second pour un verdict 50/50).
 * - Tout est exact (6gen5 E : constantes multiples de π) : aucun `calcul`, sauf 6gen2 (`exacte` : la
 *   calculatrice donne la valeur cyclométrique, revue des profils du 24/11/2026).
 */
import type { GroupeVerdict, ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceInjectiviteFonctions } from "../core6e/injectiviteFonctions.types";
import type { ExerciceFonctionsCyclometriques } from "../core6e/fonctionsCyclometriques.types";
import type { ExerciceEquationsCyclometriques } from "../core6e/equationsCyclometriques.types";
import type { ExerciceDeriveesCyclometriques } from "../core6e/deriveesCyclometriques.types";
import type { ExerciceGraphiquesCyclometriques } from "../core6e/graphiquesCyclometriques.types";

/** 6gen1 — la famille, sauf e) et f) réunies (leur verdict est constant). */
export function profilInjectiviteFonctions(e: ExerciceInjectiviteFonctions): ProfilInstance {
  const f = e.parametres.famille;
  if (f === "puissanceAffine" || f === "puissanceMonome") return { casParticulier: null, forme: "puissance" };
  if (f === "homographique" || f === "quadratique") return { casParticulier: null, forme: "homographique-ou-quadratique" };
  return { casParticulier: null, forme: f };
}

export const GROUPES_VERDICT_INJECTIVITE: GroupeVerdict[] = [
  { id: "groupe_injectivite", label: "e) ou f) : injective ou non (verdict tiré)", variantes: ["homographique", "quadratique"] },
];

/** 6gen2 — la mécanique de calcul (lecture directe, arc∘trig, trig∘arc), jamais l'existence.
 * `calcul: 'exacte'` (revue des profils, 24/11/2026) : la calculatrice affiche directement la valeur
 * (−1,047… = −π/3) ou une erreur (« n'existe pas ») — jamais tiré « calculatrice autorisée ». */
export function profilFonctionsCyclometriques(e: ExerciceFonctionsCyclometriques): ProfilInstance {
  // Valeur 0 (arctan 0, arccos 1, arcsin(sin 0), tan(arcsin 0)…) : la réponse « 0 » se lit sans calcul —
  // cas particulier facultatif (décision du professeur, 10/12/2026). L'existence reste un verdict.
  return { casParticulier: e.existe && e.valeurNumerique === 0 ? "valeur-nulle" : null, calcul: "exacte", forme: e.variante };
}

export const LIBELLE_CAS_FONCTIONS_CYCLOMETRIQUES = "Inclure un cas particulier (valeur égale à 0, lisible sans calcul)";

export const GROUPES_VERDICT_FONCTIONS_CYCLOMETRIQUES: GroupeVerdict[] = [
  { id: "groupe_existence_arc_trig", label: "2. arcfonction(trig(θ)) — existe ou non (verdict tiré)", variantes: ["arcTrig_existe", "arcTrig_inexistant"] },
  {
    id: "groupe_existence_trig_arc",
    label: "3. trig(arcfonction(n)) — existe ou non (verdict tiré)",
    variantes: ["trigArc_existe", "trigArc_causeDomaine", "trigArc_existe", "trigArc_causePiSur2"],
  },
];

export const LIBELLE_CAS_EQUATIONS_CYCLOMETRIQUES =
  "Inclure un cas particulier (sans solution réglée en une ligne, argument sans constante ou solution 0 évidente, mêmes constantes des deux côtés)";

/** 6gen3 — variante (sous-cas en variante 4) ; « aucune solution » de la variante 3 = cas particulier.
 * Ajoutés le 10/12/2026 (audit « exercices bidons ») : argument sans constante arcf(ax) ou solution 0
 * évidente (variante 1 ; variante 4 arcsin/arctan à deux arguments sans constante) et mêmes constantes des
 * deux côtés (variante 2 : x = 0 se voit). */
export function profilEquationsCyclometriques(e: ExerciceEquationsCyclometriques): ProfilInstance {
  if (e.variante === "arcfonctionsDifferentes") {
    const sansConstante = e.sousCas === "asin_atan" && e.arg1.b === 0 && e.arg2.b === 0;
    return { casParticulier: sansConstante ? "argument-sans-constante" : null, forme: `4:${e.sousCas}` };
  }
  if (e.variante === "angleQuadratique") return { casParticulier: e.candidats.length === 0 ? "aucune-solution" : null, forme: e.variante };
  if (e.variante === "angleLineaire") {
    const solutionNulle = e.candidats.some((c) => c.x === 0 && c.accepteAttendu);
    return { casParticulier: e.arg.b === 0 || solutionNulle ? "argument-sans-constante" : null, forme: e.variante };
  }
  return { casParticulier: e.arg1.b === e.arg2.b ? "memes-constantes" : null, forme: e.variante };
}

/** 6gen4 — famille, plus la fonction intérieure (A) et le sous-cas (G). */
export function profilDeriveesCyclometriques(e: ExerciceDeriveesCyclometriques): ProfilInstance {
  if (e.famille === "A") return { casParticulier: null, forme: `A:${e.uType}` };
  if (e.famille === "G") return { casParticulier: null, forme: `G:${e.sousCas}` };
  return { casParticulier: null, forme: e.famille };
}

/** 6gen5 — famille (le graphique, la parité et les extremums sont des verdicts). */
export function profilGraphiquesCyclometriques(e: ExerciceGraphiquesCyclometriques): ProfilInstance {
  return { casParticulier: null, forme: e.famille };
}
