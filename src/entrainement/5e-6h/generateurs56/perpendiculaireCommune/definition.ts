import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExercicePC } from "./index";
import { donnees, etapesPC } from "./etapes";

/** `56gen164` : perpendiculaire commune et distance de deux droites gauches. */
export const DEFINITION_PC: DefinitionEcrans<ExercicePC, string> = definitionEtapesA<ExercicePC>({ etapes: etapesPC, consigneGenerale: donnees });
