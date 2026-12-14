import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceCO } from "./index";
import { donnees, etapesCO } from "./etapes";

/** `64gen38` (copie de `56gen136`) : colinéarité, alignement, paramètre. */
export const DEFINITION_CO: DefinitionEcrans<ExerciceCO, string> = definitionEtapes<ExerciceCO>({ etapes: etapesCO, consigneGenerale: donnees });
