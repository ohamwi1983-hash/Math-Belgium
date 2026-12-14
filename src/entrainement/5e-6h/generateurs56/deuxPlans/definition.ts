import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDPl } from "./index";
import { donnees, etapesDPl } from "./etapes";

/** `56gen159` : position relative de deux plans, perpendicularité, paramètre. */
export const DEFINITION_DPL: DefinitionEcrans<ExerciceDPl, string> = definitionEtapesA<ExerciceDPl>({ etapes: etapesDPl, consigneGenerale: donnees });
