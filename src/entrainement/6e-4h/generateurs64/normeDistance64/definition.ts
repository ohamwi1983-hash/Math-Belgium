import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceND } from "./index";
import { donnees, etapesND } from "./etapes";

/** `64gen36` (copie de `56gen138`) : distance à l'origine, distance, norme, nature d'un triangle. */
export const DEFINITION_ND: DefinitionEcrans<ExerciceND, string> = definitionEtapes<ExerciceND>({ etapes: etapesND, consigneGenerale: donnees });
