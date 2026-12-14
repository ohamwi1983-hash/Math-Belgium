// Copie 6e (4h) de `5e-6h/generateurs56/sommeSolide/definition.ts` (64gen29 ← 56gen134, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceSS } from "./index";
import { donnees, etapesSS } from "./etapes";

/** `64gen29` : somme (avec ou sans terme soustrait) réduite et désignée sur la figure (vecteur : origine puis extrémité). */
export const DEFINITION_SS: DefinitionEcrans<ExerciceSS, string> = definitionEtapes<ExerciceSS>({ etapes: etapesSS, consigneGenerale: donnees, figure: (e) => e.svg });
