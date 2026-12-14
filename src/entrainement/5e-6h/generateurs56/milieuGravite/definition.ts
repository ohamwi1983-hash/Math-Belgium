import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceMG } from "./index";
import { donnees, etapesMG } from "./etapes";

/** `56gen139` : milieu, extrémité, centre de gravité, sommet manquant. */
export const DEFINITION_MG: DefinitionEcrans<ExerciceMG, string> = definitionEtapes<ExerciceMG>({ etapes: etapesMG, consigneGenerale: donnees });
