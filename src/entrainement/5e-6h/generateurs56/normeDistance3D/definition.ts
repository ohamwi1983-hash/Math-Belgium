import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceND } from "./index";
import { donnees, etapesND } from "./etapes";

/** `56gen138` : norme, distance, nature d'un triangle, paramètre. */
export const DEFINITION_ND: DefinitionEcrans<ExerciceND, string> = definitionEtapes<ExerciceND>({ etapes: etapesND, consigneGenerale: donnees });
