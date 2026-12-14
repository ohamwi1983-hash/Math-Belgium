import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExercicePG } from "./index";
import { donnees, etapesPG } from "./etapes";

/** `56gen141` : parallélogramme (AB = DC), quatrième sommet, nature par les longueurs. */
export const DEFINITION_PG: DefinitionEcrans<ExercicePG, string> = definitionEtapes<ExercicePG>({ etapes: etapesPG, consigneGenerale: donnees });
