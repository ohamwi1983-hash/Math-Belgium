// Copie 6e (4h) de `5e-6h/generateurs56/equationsPlan/definition.ts` (64gen45 ← 56gen155, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { avecParametresManuel } from "../../commun64/parametresManuel64";
import type { ExerciceEP64 } from "./index";
import { donnees, etapesEP64 } from "./etapes";

/** `64gen45` : équations paramétriques (r, s) et cartésienne d'un plan, sans déterminant ; points d'un plan. */
export const DEFINITION_EP64: DefinitionEcrans<ExerciceEP64, string> = avecParametresManuel(definitionEtapesA<ExerciceEP64>({ etapes: etapesEP64, consigneGenerale: donnees }));
