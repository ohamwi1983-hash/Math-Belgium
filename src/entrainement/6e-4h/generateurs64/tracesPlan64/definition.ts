// Copie 6e (4h) de `5e-6h/generateurs56/tracesPlan/definition.ts` (64gen48 ← 56gen158, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import type { ExerciceTP64 } from "./index";
import { donnees, etapesTP64, figurePapier } from "./etapes";

/** `64gen48` : points d'intersection d'un plan avec les axes, trace sur un plan du repère, plan par ses traces. */
export const DEFINITION_TP64: DefinitionEcrans<ExerciceTP64, string> = definitionEtapesA<ExerciceTP64>({ etapes: etapesTP64, consigneGenerale: donnees, figure: figurePapier });
