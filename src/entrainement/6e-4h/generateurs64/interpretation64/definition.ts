import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../../../5e-6h/generateurs56/communSystemes";
import type { ExerciceIS } from "./index";
import { donnees, etapesIS } from "./etapes";

/** `64gen53` (copie de `56gen173`) : intersection et position de trois plans. */
export const DEFINITION_IS_64: DefinitionEcrans<ExerciceIS, string> = definitionSysteme<ExerciceIS>({ etapes: etapesIS, consigneGenerale: donnees });
