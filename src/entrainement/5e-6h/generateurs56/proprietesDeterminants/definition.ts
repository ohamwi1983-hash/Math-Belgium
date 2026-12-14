import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExercicePD } from "./index";
import { donnees, etapesPD } from "./etapes";

/** `56gen168` : propriété qui annule le déterminant, effet d'une transformation. */
export const DEFINITION_PD: DefinitionEcrans<ExercicePD, string> = definitionSysteme<ExercicePD>({ etapes: etapesPD, consigneGenerale: donnees });
