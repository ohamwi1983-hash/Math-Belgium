import type { ExerciceFormeSinus } from "./index";
import type { PhaseFormeSinus } from "./format";
import { aide1Parametre, aide2Parametre, consigneParametre } from "./format";
import { DEFINITION_FORME_SINUS } from "./definition";
import { scinderDefinition } from "../../commun56/scissionEcrans56";

/**
 * `56gen47` — définition d'ÉCRAN (lot 2 de la saisie, décision du professeur du 05/12/2026) : UN paramètre de
 * sinusoïde par écran, comme 5gen8 du professeur (A, puis b ; ω, puis φ), chacun avec sa consigne et ses aides.
 * Le papier et les `?code=` gardent `DEFINITION_FORME_SINUS` (mêmes étapes, même barème).
 */
const LIBELLES: Partial<Record<PhaseFormeSinus, string[]>> = { amplitude: ["Amplitude A", "Décalage vertical b"], phase: ["Pulsation ω", "Déphasage φ"] };

export const DEFINITION_FORME_SINUS_ECRAN = scinderDefinition<ExerciceFormeSinus, PhaseFormeSinus>(DEFINITION_FORME_SINUS, (e, p, i) => LIBELLES[p]?.[i] ?? DEFINITION_FORME_SINUS.libelle(e, p), {
  consigne: consigneParametre,
  aide1: aide1Parametre,
  aide2: aide2Parametre,
});
