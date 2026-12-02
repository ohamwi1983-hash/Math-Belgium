import type { ExerciceModelisationSinusoide, TechniquePhase1 } from "../../../5e-4h/core5e/modelisationSinusoide.types";
import { construireAvecTechnique } from "./index";
import { DEFINITION_56GEN39, estModelisation56, genererFamille56 } from "./variantes56";
import type { ExerciceModelisation56, Famille56 } from "./variantes56";

/**
 * 56gen39 — catalogue « mixte » : les indices des techniques de 5gen13 sont gardés (b1 0, b2 1, b3 2, donnee 3),
 * « roueForaine » est AJOUTÉE EN FIN (4). B1 et B3 restent servies par l'appli copiée (sans phase 2) ; B2 et
 * « donnée », dont la phase 2 était une équation ou n'avaient aucun écran sans elle, sont réécrites sur le socle
 * d'écrans (`variantes56.ts`), comme la roue foraine. Tirage libre (appli ET papier) : les cinq à parts égales.
 */
export const CATALOGUE_56GEN39: { id: TechniquePhase1 | Famille56; label: string }[] = [
  { id: "b1", label: "Grande roue (A, b, ω ; φ littéral)" },
  { id: "b2", label: "Maximum, minimum et un extremum connu, puis une valeur du modèle" },
  { id: "b3", label: "Deux points de la courbe" },
  { id: "donnee", label: "Fonction donnée en cosinus : la réécrire en A sin(ωt + φ) + b" },
  { id: "roueForaine", label: "Roue foraine : tours par heure, départ en bas, tableau de valeurs" },
];

export type Exercice56gen39 = ExerciceModelisationSinusoide | ExerciceModelisation56;

export function variante56gen39(id: string): Exercice56gen39 {
  if (id === "b1" || id === "b3") return construireAvecTechnique(id);
  if (id === "b2" || id === "donnee" || id === "roueForaine") return genererFamille56(id);
  return genererExercice56gen39Libre();
}

export function genererExercice56gen39Libre(): Exercice56gen39 {
  return variante56gen39(CATALOGUE_56GEN39[Math.floor(Math.random() * CATALOGUE_56GEN39.length)]!.id);
}

/** Tirage libre parmi les seules variantes du socle (appli mixte, « Nouvel exercice » depuis une variante du socle). */
export function genererModelisation56Libre(): ExerciceModelisation56 {
  const ids: Famille56[] = ["b2", "donnee", "roueForaine"];
  return genererFamille56(ids[Math.floor(Math.random() * ids.length)]!);
}

export const DEFINITION_56GEN39_APPLI = DEFINITION_56GEN39;
export { estModelisation56 };
