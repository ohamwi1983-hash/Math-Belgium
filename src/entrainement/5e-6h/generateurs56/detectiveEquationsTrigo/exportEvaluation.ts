import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDT } from "./index";
import { OUTILS_DT } from "./definition";

/**
 * Adaptateur papier de `56gen178` « Détective d'erreurs : équations trigonométriques » (socle `communDetective56`) :
 * l'exercice, la copie numérotée (marge rouge), la consigne globale ; les trois écrans = étapes a, b, c du corrigé. Type
 * d'erreur = variante (groupe à verdict `groupe_erreur`) ; niveau et durée CONSTANTS (`sansCharge`) ; position de la ligne
 * fausse tirée dans chaque série, jamais dans `forme` ; aucun `calcul` (détective d'erreurs) ; aucun regroupement.
 */
export const adaptateurEvaluationDetectiveEquationsTrigo = OUTILS_DT.adaptateur({
  titreDocument: "Détective d'erreurs : équations trigonométriques — Évaluation",
  nomFichierBase: "detective-erreurs-equations-trigonometriques",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDT,
  genererVariante: construireAvecVariante,
  reponsesAcceptees: "Toute formulation équivalente de la règle ; toute écriture équivalente des séries (kπ ou 2kπ et π + 2kπ, k ∈ ℤ quelconque)",
});
