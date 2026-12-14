import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDPI } from "./index";
import { donnees, etapesDPI } from "./etapes";

/** `56gen160` : point de percée, position d'une droite et d'un plan, paramètre. */
export const DEFINITION_DPI: DefinitionEcrans<ExerciceDPI, string> = definitionEtapesA<ExerciceDPI>({ etapes: etapesDPI, consigneGenerale: donnees });
