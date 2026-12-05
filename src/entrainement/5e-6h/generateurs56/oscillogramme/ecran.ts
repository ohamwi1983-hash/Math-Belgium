import type { ExerciceOscillogramme } from "./index";
import type { PhaseOscillo } from "./format";
import { aide1Parametre, aide2Parametre, consigneParametre } from "./format";
import { DEFINITION_OSCILLO } from "./definition";
import { scinderDefinition } from "../../commun56/scissionEcrans56";

/**
 * `56gen50` — définition d'ÉCRAN (lot 2 de la saisie, décision du professeur du 05/12/2026) : UN paramètre par
 * écran (la période T, puis la fréquence f), comme 5gen9 du professeur, chacun avec sa consigne et ses aides. Le
 * papier et les `?code=` gardent `DEFINITION_OSCILLO`.
 */
const LIBELLES: Partial<Record<PhaseOscillo, string[]>> = { periode: ["Période T", "Fréquence f"] };

export const DEFINITION_OSCILLO_ECRAN = scinderDefinition<ExerciceOscillogramme, PhaseOscillo>(DEFINITION_OSCILLO, (e, p, i) => LIBELLES[p]?.[i] ?? DEFINITION_OSCILLO.libelle(e, p), {
  consigne: consigneParametre,
  aide1: aide1Parametre,
  aide2: aide2Parametre,
});
