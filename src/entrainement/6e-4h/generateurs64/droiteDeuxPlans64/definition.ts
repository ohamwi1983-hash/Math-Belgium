// Copie 6e (4h) de `5e-6h/generateurs56/droiteDeuxPlans/definition.ts` (64gen44 ← 56gen154, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { avecParametresManuel } from "../../commun64/parametresManuel64";
import type { ExerciceDP64 } from "./index";
import { donnees, etapesDP64 } from "./etapes";

/** `64gen44` : droite donnée par deux plans (paramètre r du manuel 4h), point de coordonnée donnée. */
export const DEFINITION_DP64: DefinitionEcrans<ExerciceDP64, string> = avecParametresManuel(definitionEtapesA<ExerciceDP64>({ etapes: etapesDP64, consigneGenerale: donnees }));
