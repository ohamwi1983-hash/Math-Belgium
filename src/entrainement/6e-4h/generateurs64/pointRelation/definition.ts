// Copie 6e (4h) de `5e-6h/generateurs56/pointRelation/definition.ts` (64gen32 ← 56gen132, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExercicePR } from "./index";
import { donnees, etapesPR } from "./etapes";

/** `64gen32` : point défini par AM = k·BC. */
export const DEFINITION_PR: DefinitionEcrans<ExercicePR, string> = definitionEtapes<ExercicePR>({ etapes: etapesPR, consigneGenerale: donnees });
