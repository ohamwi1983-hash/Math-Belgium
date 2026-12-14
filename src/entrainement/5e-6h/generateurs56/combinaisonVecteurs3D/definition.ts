import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceCV } from "./index";
import { donnees, etapesCV } from "./etapes";

/** `56gen133` : composantes de vecteurs, réduction, combinaison. */
export const DEFINITION_CV: DefinitionEcrans<ExerciceCV, string> = definitionEtapes<ExerciceCV>({ etapes: etapesCV, consigneGenerale: donnees });
