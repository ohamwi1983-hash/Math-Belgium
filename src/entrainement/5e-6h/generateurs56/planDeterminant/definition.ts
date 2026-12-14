import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExercicePL } from "./index";
import { donnees, etapesPL } from "./etapes";

/** `56gen169` : vecteurs directeurs, cofacteurs a, b, c, équation cartésienne. */
export const DEFINITION_PL: DefinitionEcrans<ExercicePL, string> = definitionSysteme<ExercicePL>({ etapes: etapesPL, consigneGenerale: donnees });
