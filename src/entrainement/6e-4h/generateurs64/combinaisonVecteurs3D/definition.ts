// Copie 6e (4h) de `5e-6h/generateurs56/combinaisonVecteurs3D/definition.ts` (64gen33 ← 56gen133, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceCV } from "./index";
import { donnees, etapesCV } from "./etapes";

/** `64gen33` : composantes de deux vecteurs, puis de leur combinaison. */
export const DEFINITION_CV: DefinitionEcrans<ExerciceCV, string> = definitionEtapes<ExerciceCV>({ etapes: etapesCV, consigneGenerale: donnees });
