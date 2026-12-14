import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceGL } from "./index";
import { donnees, etapesGL } from "./etapes";

/** `56gen170` : opérations sur les lignes et nouvelle ligne, ensemble des solutions, interprétation. */
export const DEFINITION_GL: DefinitionEcrans<ExerciceGL, string> = definitionSysteme<ExerciceGL>({ etapes: etapesGL, consigneGenerale: donnees });
