import type { ExerciceSon } from "./index";
import type { PhaseSon } from "./format";
import { aide1Parametre, aide2Parametre, consigneParametre } from "./format";
import { DEFINITION_SON } from "./definition";
import { scinderDefinition } from "../../commun56/scissionEcrans56";

/**
 * `56gen48` — définition d'ÉCRAN (lot 2 de la saisie, décision du professeur du 05/12/2026) : UN paramètre par
 * écran (A, puis ω ; son A, puis son B), comme 5gen8 du professeur, chacun avec sa consigne. Le papier et les
 * `?code=` gardent `DEFINITION_SON`.
 */
const LIBELLES: Partial<Record<PhaseSon, string[]>> = {
  expression: ["Amplitude A", "Pulsation ω"],
  periodes: ["Période du son A", "Période du son B"],
  frequences: ["Fréquence du son A", "Fréquence du son B"],
  longueurs: ["Longueur d'onde du son A", "Longueur d'onde du son B"],
};

export const DEFINITION_SON_ECRAN = scinderDefinition<ExerciceSon, PhaseSon>(DEFINITION_SON, (e, p, i) => LIBELLES[p]?.[i] ?? DEFINITION_SON.libelle(e, p), {
  consigne: consigneParametre,
  aide1: aide1Parametre,
  aide2: aide2Parametre,
});
