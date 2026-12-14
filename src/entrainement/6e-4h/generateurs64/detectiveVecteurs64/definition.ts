import { outilsDetective } from "../../../5e-6h/generateurs56/communDetective56";
import type { ExerciceDV } from "./index";
import { description, scenario } from "./modele";

/** `64gen41` (copie de `56gen180`) : ligne fausse (choix), erreur (quatre descriptions), correction (champ(s) ou conclusion à choisir). */
export const OUTILS_DV = outilsDetective<ExerciceDV>({ scenario, description });
export const DEFINITION_DV = OUTILS_DV.definition;
export const copieDV = OUTILS_DV.copie;
