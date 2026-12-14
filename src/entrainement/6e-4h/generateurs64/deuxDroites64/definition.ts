import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import type { ExerciceDD } from "./index";
import { donnees, etapesDD } from "./etapes";

/** `64gen51` (copie de `56gen161`) : position relative de deux droites de l'espace, point commun, orthogonalité. */
export const DEFINITION_DD_64: DefinitionEcrans<ExerciceDD, string> = definitionEtapesA<ExerciceDD>({ etapes: etapesDD, consigneGenerale: donnees });
