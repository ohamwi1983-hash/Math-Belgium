import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceVN } from "./index";
import { donnees, etapesVN } from "./etapes";

/** `56gen156` : plan par un point et un vecteur normal (donné, droite perpendiculaire, plan parallèle, plan médiateur, vecteurs directeurs). */
export const DEFINITION_VN: DefinitionEcrans<ExerciceVN, string> = definitionEtapesA<ExerciceVN>({ etapes: etapesVN, consigneGenerale: donnees });
