import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceCO } from "./index";
import { donnees, etapesCO } from "./etapes";

/** `56gen136` : colinéarité, alignement, paramètre, vecteur directeur. */
export const DEFINITION_CO: DefinitionEcrans<ExerciceCO, string> = definitionEtapes<ExerciceCO>({ etapes: etapesCO, consigneGenerale: donnees });
