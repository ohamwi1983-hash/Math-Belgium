import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceLM } from "./index";
import { donnees, etapesLM } from "./etapes";

/** `56gen165` : genre, terme a_ij, place d'un terme ; terme général ; matrice d'un système. */
export const DEFINITION_LM: DefinitionEcrans<ExerciceLM, string> = definitionSysteme<ExerciceLM>({ etapes: etapesLM, consigneGenerale: donnees });
