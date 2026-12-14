// Copie 6e (4h) de `5e-6h/generateurs56/ensemblesParticuliers/definition.ts` (64gen47 ← 56gen157, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import type { ExerciceEPa64 } from "./index";
import { donnees, etapesEPa64, figurePapier } from "./etapes";

/** `64gen47` : plans et droites parallèles aux axes ou aux plans du repère. */
export const DEFINITION_EPA64: DefinitionEcrans<ExerciceEPa64, string> = definitionEtapesA<ExerciceEPa64>({ etapes: etapesEPa64, consigneGenerale: donnees, figure: figurePapier });
