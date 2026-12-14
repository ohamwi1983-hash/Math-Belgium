// Copie 6e (4h) de `6e-6h/generateurs6e/fonctionAire/profil.ts` (64gen18 ← 6gen78, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceFonctionAire } from "./core/fonctionAire.types";
import { extremumsA, pointsTableau, zerosChangementSigne, zerosInterieurs } from "./moteur/modeleFonctionAire";
import { phasesPourExercice } from "./moteur/typesFonctionAire";
import { valeursExactesAttendues } from "./moteur/verificationFonctionAire";

/**
 * Profil de tirage équilibré de `6gen78` « La fonction aire » (`.claude/rules/
 * feuilles-evaluations.md`, « Tirage équilibré des évaluations »).
 *
 * - Cas particulier facultatif `extremum-au-depart` (10/12/2026), voir `profilFonctionAire`.
 * - `forme` = signature de difficulté, identique d'une série à l'autre, question par question :
 *   la variante, le nombre de changements de signe de f (1 ou 2 : nombre d'extremums de A, de
 *   lobes à compter), puis, quand on CALCULE des valeurs de A : `pi` si une valeur demandée fait
 *   intervenir un demi-disque, `ai` si une valeur est demandée à GAUCHE de a (intégrale aux bornes
 *   inversées) ; pour `variations` et `extremums`, `contact` si f a un zéro SANS changement de
 *   signe (une ligne piège de plus). Exemple : « extremums-2ch-pi-contact ». Seuls les nombres et
 *   la courbe changent entre les séries.
 * - La position du bon graphique (variante `graphique`) reste tirée au hasard dans chaque série.
 * - `calcul` absent : tout est exact (triangles, trapèzes, demi-disques), sans calculatrice.
 */

/** Abscisses où une valeur de A est demandée (hors A(a)). */
function abscissesDemandees(e: ExerciceFonctionAire): number[] {
  switch (e.variante) {
    case "valeurs":
      return e.points;
    case "variations":
      return pointsTableau(e);
    case "extremums":
      return extremumsA(e).map((m) => m.x);
    case "pente":
      return [e.points[0]];
    case "graphique":
      return [];
  }
}

export function formeFonctionAire(e: ExerciceFonctionAire): string {
  const morceaux = [e.variante, `${zerosChangementSigne(e).length}ch`];
  const valeurs = phasesPourExercice(e).flatMap((phase) => valeursExactesAttendues(e, phase));
  if (valeurs.some((v) => v.quartPi !== 0)) morceaux.push("pi");
  if (abscissesDemandees(e).some((x) => x < e.a)) morceaux.push("ai");
  if ((e.variante === "variations" || e.variante === "extremums") && zerosInterieurs(e).some((z) => !z.changeSigne)) morceaux.push("contact");
  return morceaux.join("-");
}

/** Cas particulier facultatif (10/12/2026, audit « exercices bidons ») : variante `extremums`, un extremum
 * au point de départ a de A(x) = ∫ₐˣ f — sa valeur A(a) = 0 se lit sans calcul d'aire. */
export function profilFonctionAire(e: ExerciceFonctionAire): ProfilInstance {
  const auDepart = e.variante === "extremums" && extremumsA(e).some((m) => Math.abs(m.x - e.a) < 1e-9);
  return { casParticulier: auDepart ? "extremum-au-depart" : null, forme: formeFonctionAire(e) };
}

export const LIBELLE_CAS_FONCTION_AIRE = "Inclure un cas particulier (extremum au point de départ a : A(a) = 0)";
