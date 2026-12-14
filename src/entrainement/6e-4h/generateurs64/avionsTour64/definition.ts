import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceAV } from "./index";
import { donnees, etapesAV } from "./etapes";

/** `64gen37` (copie de `56gen142`) : vecteurs-positions de deux avions, distance à la tour, vecteur, distance. */
export const DEFINITION_AV: DefinitionEcrans<ExerciceAV, string> = definitionEtapes<ExerciceAV>({ etapes: etapesAV, consigneGenerale: donnees });
