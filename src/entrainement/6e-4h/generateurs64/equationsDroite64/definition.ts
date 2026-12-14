// Copie 6e (4h) de `5e-6h/generateurs56/equationsDroite3D/definition.ts` (64gen43 ← 56gen153, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { avecParametresLettre } from "../../commun64/parametresDroiteK64";
import type { ExerciceED64 } from "./index";
import { donnees, etapesED64, lettreED } from "./etapes";

/** `64gen43` : équations paramétriques et cartésiennes d'une droite de l'espace, point de coordonnée donnée (paramètres r ⁄ k du manuel 4h). */
export const DEFINITION_ED64: DefinitionEcrans<ExerciceED64, string> = avecParametresLettre(definitionEtapesA<ExerciceED64>({ etapes: etapesED64, consigneGenerale: donnees }), lettreED);
