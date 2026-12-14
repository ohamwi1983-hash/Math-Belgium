import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDV } from "./index";
import { OUTILS_DV } from "./definition";

/**
 * Adaptateur papier de `56gen180` « Détective d'erreurs : géométrie vectorielle » (socle `communDetective56`) : l'exercice,
 * la copie numérotée (marge rouge), la consigne globale ; les trois écrans = étapes a, b, c du corrigé. Type d'erreur =
 * variante (groupe à verdict `groupe_erreur`) ; niveau et durée CONSTANTS (`sansCharge`) ; position de la ligne fausse
 * tirée dans chaque série, jamais dans `forme` ; aucun `calcul` (règle du 24/11 : détective d'erreurs) ; aucun regroupement.
 */
export const adaptateurEvaluationDetectiveVectorielle = OUTILS_DV.adaptateur({
  titreDocument: "Détective d'erreurs : géométrie vectorielle — Évaluation",
  nomFichierBase: "detective-erreurs-geometrie-vectorielle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDV,
  genererVariante: construireAvecVariante,
  reponsesAcceptees: "Toute formulation équivalente de la règle ; valeurs exactes sous toute forme équivalente ; arrondis plus précis que demandé",
});
