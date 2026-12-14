// Copie 6e (4h) de `5e-6h/generateurs56/parallelogrammeEspace/definition.ts` (64gen31 ← 56gen141, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExercicePG } from "./index";
import { donnees, etapesPG } from "./etapes";

/** `64gen31` : parallélogramme (AB = DC), quatrième sommet, nature par les longueurs. */
export const DEFINITION_PG: DefinitionEcrans<ExercicePG, string> = definitionEtapes<ExercicePG>({ etapes: etapesPG, consigneGenerale: donnees });
