import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceEP } from "./index";
import { donnees, etapesEP } from "./etapes";

/** `56gen155` : équations paramétriques et cartésienne d'un plan, appartenance d'un point. */
export const DEFINITION_EP: DefinitionEcrans<ExerciceEP, string> = definitionEtapesA<ExerciceEP>({ etapes: etapesEP, consigneGenerale: donnees });
