// Copie 6e (4h) de `5e-6h/generateurs56/planVecteurNormal/definition.ts` (64gen46 ← 56gen156, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { avecParametresManuel } from "../../commun64/parametresManuel64";
import type { ExerciceVN64 } from "./index";
import { donnees, etapesVN64 } from "./etapes";

/** `64gen46` : équation d'un plan par un point et un vecteur normal (donné, d'une droite perpendiculaire, d'un plan parallèle, AB). */
export const DEFINITION_VN64: DefinitionEcrans<ExerciceVN64, string> = avecParametresManuel(definitionEtapesA<ExerciceVN64>({ etapes: etapesVN64, consigneGenerale: donnees }));
