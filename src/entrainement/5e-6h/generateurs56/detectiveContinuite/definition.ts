import { outilsDetective } from "../communDetective56";
import type { ExerciceDC } from "./index";
import { description, scenario } from "./modele";

/** `56gen177` : ligne fausse (choix), erreur (quatre descriptions), correction (champ(s) ou conclusion à choisir). */
export const OUTILS_DC = outilsDetective<ExerciceDC>({ scenario, description });
export const DEFINITION_DC = OUTILS_DC.definition;
export const copieDC = OUTILS_DC.copie;
