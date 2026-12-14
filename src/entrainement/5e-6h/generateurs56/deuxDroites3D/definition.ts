import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDD } from "./index";
import { donnees, etapesDD } from "./etapes";

/** `56gen161` : position relative de deux droites de l'espace, point commun, orthogonalité, deux drones. */
export const DEFINITION_DD: DefinitionEcrans<ExerciceDD, string> = definitionEtapesA<ExerciceDD>({ etapes: etapesDD, consigneGenerale: donnees });
