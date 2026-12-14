import { outilsDetective } from "../communDetective56";
import type { ExerciceDO } from "./index";
import { description, scenario } from "./modele";

/** `56gen179` : ligne fausse (choix), erreur (quatre descriptions), correction (désignation sur la figure, distance exacte ou conclusion). */
export const OUTILS_DO = outilsDetective<ExerciceDO>({ scenario, description });
export const DEFINITION_DO = OUTILS_DO.definition;
export const copieDO = OUTILS_DO.copie;
