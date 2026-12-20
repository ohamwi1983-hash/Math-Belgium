import type { ExerciceDetective56 } from "../communDetective56";
import { entier, finInstance, parmi } from "../communDetective56";
import { LEURRES, NB_CONFIGS } from "./modele";

/**
 * `56gen179` — « Détective d'erreurs : orthogonalité dans l'espace » (5e (6h), chapitre « Orthogonalité dans l'espace »,
 * carte en fin du point 7, processus 3 TRANSFÉRER ; chantier DÉTECTIVES du 14/12/2026). Mécanique de 56gen94 ⁄ 56gen117
 * (socle commun `communDetective56`) ; cube ABCDEFGH et figures de 56gen126–129 (`communOrthogonalite`).
 *
 * DÉCOMPOSITION
 * - Étapes de l'élève : (1) trouver la PREMIÈRE ligne fausse du raisonnement (les suivantes en découlent) ; (2) nommer la
 *   règle du cours mal appliquée ; (3) refaire la ligne : désigner sur la figure ce qui manquait, calculer la bonne
 *   distance, ou choisir la bonne conclusion.
 * - Variantes = types d'erreur, un par piège du cours (renvois « (cours, point n) ») :
 *   `uneSeuleDroite` (point 2 : d ⊥ α conclu avec UNE droite de α) ; `parallelesEspace` (point 1 : deux droites
 *   perpendiculaires à une même droite dites parallèles — vrai dans le plan, faux dans l'espace) ; `gauchesOrthogonales`
 *   (point 1 : « gauches donc orthogonales ») ; `plansSansDroite` (point 4 : plans ⟂ conclus avec deux droites
 *   perpendiculaires, une dans chaque plan) ; `distanceOblique` (point 6 : distance point–plan mesurée sur une oblique) ;
 *   `perpendiculaireCommune` (points 5 et 6 : une droite perpendiculaire à UNE seule des deux droites gauches prise pour
 *   la perpendiculaire commune) ; `planMediateur` (point 7 : un point qui n'est pas à égale distance mis dans le plan
 *   médiateur).
 * - Configurations : quelques configurations « canoniques » du cube, renommées par une des 48 symétries du cube (tirée) :
 *   les propriétés sont conservées, les lettres changent.
 * - Écrans : ligne fausse (choix) ; erreur (quatre descriptions, choix) ; correction : désigner une droite ou un plan EN
 *   TOUCHANT ses points sur la figure (comme 56gen127–129 ; saisie de secours « AG » dans la case), la distance exacte
 *   (champ « d = », racines acceptées, valeur approchée refusée sans tentative), ou la conclusion (choix, une tentative).
 * - Aides (deux niveaux, jamais la réponse) : contrôler chaque ligne ⁄ la règle de chaque ligne ; refaire la ligne ⁄ la
 *   règle du cours ; la règle ⁄ la méthode de la correction.
 * - Vérification : désignation LUE avant tout verdict (point inconnu, points en double ou en nombre incomplet = illisible,
 *   sans tentative), puis jugée par la géométrie exacte de la scène ; réponse de la copie → message ciblé.
 * `Math.random()` seul : `?code=` rejoue le tirage (configuration, symétrie, arête, ordres, puis `av`).
 */

export type VarianteDO = "uneSeuleDroite" | "parallelesEspace" | "gauchesOrthogonales" | "plansSansDroite" | "distanceOblique" | "perpendiculaireCommune" | "planMediateur";

export interface ExerciceDO extends ExerciceDetective56 {
  variante: VarianteDO;
  /** cfg : configuration canonique ; perm (0–5), flip (0–7) : symétrie du cube ; a : arête en cm. */
  d: Record<string, number>;
}

export const CATALOGUE_VARIANTES: { id: VarianteDO; label: string }[] = [
  { id: "uneSeuleDroite", label: "Droite ⟂ plan : une seule droite du plan" },
  { id: "parallelesEspace", label: "Deux perpendiculaires à une même droite dites parallèles" },
  { id: "gauchesOrthogonales", label: "« Gauches, donc orthogonales »" },
  { id: "plansSansDroite", label: "Plans ⟂ : deux droites perpendiculaires, une par plan" },
  { id: "distanceOblique", label: "Distance point–plan mesurée sur une oblique" },
  { id: "perpendiculaireCommune", label: "Perpendiculaire commune mal choisie" },
  { id: "planMediateur", label: "Plan médiateur : un point pas à égale distance" },
];

export function construire(variante: VarianteDO): ExerciceDO {
  const d: Record<string, number> = { cfg: entier(0, NB_CONFIGS[variante] - 1), perm: entier(0, 5), flip: entier(0, 7), a: parmi([2, 3, 4, 5, 6, 8]) };
  return { ...finInstance(variante, LEURRES[variante]), variante, d };
}

export function construireAvecVariante(id: string): ExerciceDO {
  return construire(CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? parmi(CATALOGUE_VARIANTES).id);
}

export function genererExerciceDO(): ExerciceDO {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
