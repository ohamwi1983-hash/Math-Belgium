// Copie 6e (4h) de `5e-6h/generateurs56/pointCube/definition.ts` (64gen30 ← 56gen135, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExercicePC } from "./index";
import { donnees, etapesPC } from "./etapes";

/** `64gen30` : le point atteint, puis M, désignés sur la figure du cube. */
export const DEFINITION_PC: DefinitionEcrans<ExercicePC, string> = definitionEtapes<ExercicePC>({ etapes: etapesPC, consigneGenerale: donnees, figure: (e) => e.svg });
