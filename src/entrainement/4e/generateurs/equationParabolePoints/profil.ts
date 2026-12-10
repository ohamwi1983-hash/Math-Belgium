import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceEquationParabolePoints } from "../../core/equationParabolePoints.types";

/**
 * Profil d'instance de gen125 (tirage équilibré, `.claude/rules/feuilles-evaluations.md`).
 * - `forme` = la variante (sommet, zéros, graphique, trois points) : même démarche dans toutes les
 *   séries d'une question.
 * - Variante « graphique » : ce qui se lit (sommet ou zéros) est la décision de l'écran 1, tirée
 *   50/50 dans chaque série — jamais dans `forme` (la série B aurait sinon la même forme de départ).
 * - Cas particuliers (décisions du professeur, 10/12/2026) : sommet sur l'axe des y (`sommet-sur-oy`,
 *   b = 0 : plus de développement de a(x − xS)², ou système à une inconnue en « trois points ») ;
 *   « trois points » avec A = O (`passe-par-o`, c = 0) ; un zéro nul (`zero-nul`, « 0 est une
 *   solution » : f(x) = ax(x − r), variantes « zéros » et « graphique »). a = 1 n'est jamais tiré ;
 *   pas de `calcul` (tout est exact).
 * - Pas de groupe à verdict : la forme de départ découle des données imprimées.
 */
export const LIBELLE_CAS_EQUATION_PARABOLE = "Inclure un cas particulier (sommet sur l'axe des y, parabole qui passe par l'origine, ou 0 est un zéro)";

export function profilEquationParabole(e: ExerciceEquationParabolePoints): ProfilInstance {
  const marqueurs = [
    e.sommet.x === 0 && "sommet-sur-oy",
    e.variante === "troisPoints" && e.coefficients[2] === 0 && "passe-par-o",
    (e.variante === "zeros" || e.variante === "graphique") && e.zeros.includes(0) && "zero-nul",
  ].filter((m): m is string => !!m);
  return { casParticulier: marqueurs.length ? marqueurs.join("+") : null, forme: e.variante };
}
