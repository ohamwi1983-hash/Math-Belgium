import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDPP } from "./index";
import { donnees, etapesDPP } from "./etapes";

/** `56gen162` : distance d'un point à un plan (projection, formule), entre plans parallèles, symétrique. */
export const DEFINITION_DPP: DefinitionEcrans<ExerciceDPP, string> = definitionEtapesA<ExerciceDPP>({ etapes: etapesDPP, consigneGenerale: donnees });
