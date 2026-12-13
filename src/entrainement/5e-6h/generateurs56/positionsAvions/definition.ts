import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceAV } from "./index";
import { donnees, etapesAV } from "./etapes";

/** `56gen142` : vecteurs-positions d'avions et d'un drone, distance. */
export const DEFINITION_AV: DefinitionEcrans<ExerciceAV, string> = definitionEtapes<ExerciceAV>({ etapes: etapesAV, consigneGenerale: donnees });
