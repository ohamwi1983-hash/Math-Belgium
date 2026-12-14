import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../communAnalytique/etapes";
import type { ExerciceED } from "./index";
import { donnees, etapesED } from "./etapes";

/** `56gen153` : équations paramétriques et cartésiennes d'une droite de l'espace, appartenance d'un point. */
export const DEFINITION_ED: DefinitionEcrans<ExerciceED, string> = definitionEtapesA<ExerciceED>({ etapes: etapesED, consigneGenerale: donnees });
