// Copie 6e (4h) de `5e-6h/generateurs56/milieuGravite/definition.ts` (64gen34 ← 56gen139, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceMG } from "./index";
import { donnees, etapesMG } from "./etapes";

/** `64gen34` : milieu d'un segment, extrémité connaissant le milieu. */
export const DEFINITION_MG: DefinitionEcrans<ExerciceMG, string> = definitionEtapes<ExerciceMG>({ etapes: etapesMG, consigneGenerale: donnees });
