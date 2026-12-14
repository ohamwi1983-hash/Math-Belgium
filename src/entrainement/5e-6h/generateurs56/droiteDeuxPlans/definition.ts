import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceDP } from "./index";
import { donnees, etapesDP } from "./etapes";

/** `56gen154` : droite donnée par deux plans, droite perpendiculaire à un plan. */
export const DEFINITION_DP: DefinitionEcrans<ExerciceDP, string> = definitionEtapesA<ExerciceDP>({ etapes: etapesDP, consigneGenerale: donnees });
