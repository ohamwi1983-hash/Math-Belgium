// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/probabilitesProblemes/profilEvaluation.ts` (64gen64, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
/**
 * Profil d'instance de `6gen33` (« Probabilités : problèmes ») pour le TIRAGE ÉQUILIBRÉ des
 * évaluations (`AdaptateurFeuilleExercices.profilInstance`, `.claude/rules/feuilles-evaluations.md`).
 *
 * Cas particulier (ce qui RACCOURCIT la résolution) : seulement en B « au moins k succès » avec
 * k = 1 — « au moins un succès » se règle en une ligne par l'événement contraire, 1 − (1 − p)ⁿ, sans
 * compter de chemins. Mesures (5 000 tirages par variante) : la variante « B — au moins k succès »
 * fixe n = 4, k uniforme dans {1, 2, 3} → 33 % ; en tirage libre (n ∈ {3, 4, 5}) ≈ 18 % de la
 * famille B. Le vrai/faux de F est vrai dans 49 à 51 % des cas selon le montage. Aucune autre famille n'a de
 * raccourci : A (n entre 4 et 8), C (k = 1 ou 2), E, F et G demandent toujours toutes les étapes ; le
 * vrai/faux de F est un verdict, jamais un cas particulier.
 *
 * Calculatrice :
 * - A (produit de facteurs (365 − k)/365), E (Bayes à données réalistes : 0,1395 / 0,2125…) et F
 *   (fiabilités à 4 décimales) l'exigent toujours → `calcul: 'calculatrice'` (et
 *   `calculatriceIndispensable` de l'adaptateur) ;
 * - B : à la main jusqu'à 4 épreuves (p à une décimale), calculatrice pour 5 épreuves ;
 * - C (produits de trois nombres à une décimale) et G (fractions simples) : faisables à la main ET
 *   à la calculatrice → `calcul` absent (sans objet, tirés dans les deux régimes).
 *
 * `forme` : la structure de la question (famille et demande, configuration des montages de F) est
 * imposée identique d'une série à l'autre.
 */
import type { ProfilInstance } from "../../../../../export/genererFeuilleExercices";
import type { ExerciceProbabilitesProblemes } from "../../core6e/probabilitesProblemes.types";

export const LIBELLE_CAS_PROBABILITES_PROBLEMES = "Inclure un cas particulier (épreuves répétées : « au moins un succès », réglé par l'événement contraire)";

export function profilProbabilitesProblemes(e: ExerciceProbabilitesProblemes): ProfilInstance {
  switch (e.famille) {
    case "A":
      return { casParticulier: null, calcul: "calculatrice", forme: "A" };
    case "B":
      return {
        casParticulier: e.demandeEcran3 === "auMoinsK" && e.k === 1 ? "au-moins-un-succes" : null,
        ...(e.n === 5 ? { calcul: "calculatrice" as const } : {}),
        forme: `B-${e.demandeEcran3}`,
      };
    case "C":
      return { casParticulier: null, forme: `C-k${e.k}` };
    case "E":
      return { casParticulier: null, calcul: "calculatrice", forme: `E-${e.base.demandeEcran3}` };
    case "F":
      return { casParticulier: null, calcul: "calculatrice", forme: `F-${e.configuration}-${e.demandeEcran3}` };
  }
}
