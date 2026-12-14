import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceEPa } from "./index";
import { donnees, etapesEPa, figurePapier } from "./etapes";

/** `56gen157` : plans et droites parallèles aux axes ou aux plans du repère. */
export const DEFINITION_EPA: DefinitionEcrans<ExerciceEPa, string> = definitionEtapesA<ExerciceEPa>({ etapes: etapesEPa, consigneGenerale: donnees, figure: figurePapier });
