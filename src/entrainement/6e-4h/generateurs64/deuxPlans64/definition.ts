import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import type { ExerciceDPl } from "./index";
import { donnees, etapesDPl } from "./etapes";

/** `64gen49` (copie de `56gen159`) : position relative de deux plans, perpendicularité, paramètre. */
export const DEFINITION_DPL_64: DefinitionEcrans<ExerciceDPl, string> = definitionEtapesA<ExerciceDPl>({ etapes: etapesDPl, consigneGenerale: donnees });
