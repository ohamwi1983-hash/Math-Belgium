import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExercicePC } from "./index";
import { donnees, etapesPC } from "./etapes";

/** `56gen135` : le point atteint, puis M, désignés sur la figure du cube. */
export const DEFINITION_PC: DefinitionEcrans<ExercicePC, string> = definitionEtapes<ExercicePC>({ etapes: etapesPC, consigneGenerale: donnees, figure: (e) => e.svg });
