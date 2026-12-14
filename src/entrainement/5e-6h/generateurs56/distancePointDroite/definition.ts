import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDPD } from "./index";
import { donnees, etapesDPD } from "./etapes";

/** `56gen163` : distance d'un point à une droite par le plan perpendiculaire, symétrique. */
export const DEFINITION_DPD: DefinitionEcrans<ExerciceDPD, string> = definitionEtapesA<ExerciceDPD>({ etapes: etapesDPD, consigneGenerale: donnees });
