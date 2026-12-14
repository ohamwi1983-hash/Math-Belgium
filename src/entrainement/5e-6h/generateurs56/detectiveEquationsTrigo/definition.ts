import { outilsDetective } from "../communDetective56";
import type { ExerciceDT } from "./index";
import { description, scenario } from "./modele";

/** `56gen178` : ligne fausse (choix), erreur (quatre descriptions), correction (séries de solutions ou bornes de l'arc). */
export const OUTILS_DT = outilsDetective<ExerciceDT>({ scenario, description });
export const DEFINITION_DT = OUTILS_DT.definition;
export const copieDT = OUTILS_DT.copie;
