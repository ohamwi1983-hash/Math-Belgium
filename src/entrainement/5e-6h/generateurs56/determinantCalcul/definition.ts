import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceDC } from "./index";
import { donnees, etapesDC } from "./etapes";

/** `56gen166` : déterminant d'ordre 2, règle de Sarrus, « si cela a un sens ». */
export const DEFINITION_DC: DefinitionEcrans<ExerciceDC, string> = definitionSysteme<ExerciceDC>({ etapes: etapesDC, consigneGenerale: donnees });
