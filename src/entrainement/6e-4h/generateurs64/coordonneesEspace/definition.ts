// Copie 6e (4h) de `5e-6h/generateurs56/coordonneesEspace/definition.ts` (64gen28 ← 56gen131, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import type { ExerciceCE } from "./index";
import { donnees, etapesCE } from "./etapes";

/** `64gen28` : coordonnées d'un sommet, milieu d'un segment, distance — figure du repère sous l'énoncé. */
export const DEFINITION_CE: DefinitionEcrans<ExerciceCE, string> = definitionEtapes<ExerciceCE>({
  etapes: etapesCE,
  consigneGenerale: donnees,
  figure: (e) => e.svg,
});
