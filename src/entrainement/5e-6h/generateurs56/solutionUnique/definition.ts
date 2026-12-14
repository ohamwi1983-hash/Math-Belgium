import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceSU } from "./index";
import { donnees, etapesSU } from "./etapes";

/** `56gen172` : verdict et justification (système ; ensemble de solutions possible). */
export const DEFINITION_SU: DefinitionEcrans<ExerciceSU, string> = definitionSysteme<ExerciceSU>({ etapes: etapesSU, consigneGenerale: donnees });
