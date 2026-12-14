import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceTP } from "./index";
import { donnees, etapesTP, figurePapier } from "./etapes";

/** `56gen158` : points d'intersection d'un plan avec les axes, trace sur un plan du repère, plan par ses traces. */
export const DEFINITION_TP: DefinitionEcrans<ExerciceTP, string> = definitionEtapesA<ExerciceTP>({ etapes: etapesTP, consigneGenerale: donnees, figure: figurePapier });
