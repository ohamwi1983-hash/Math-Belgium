import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceDS } from "./index";
import { donnees, etapesDS } from "./etapes";

/** `56gen174` : |A| en m, valeurs qui l'annulent, nature pour chacune. */
export const DEFINITION_DS: DefinitionEcrans<ExerciceDS, string> = definitionSysteme<ExerciceDS>({ etapes: etapesDS, consigneGenerale: donnees });
