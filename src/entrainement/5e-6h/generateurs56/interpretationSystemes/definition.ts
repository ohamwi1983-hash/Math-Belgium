import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceIS } from "./index";
import { donnees, etapesIS } from "./etapes";

/** `56gen173` : position de deux droites et points communs ; intersection et position de trois plans. */
export const DEFINITION_IS: DefinitionEcrans<ExerciceIS, string> = definitionSysteme<ExerciceIS>({ etapes: etapesIS, consigneGenerale: donnees });
