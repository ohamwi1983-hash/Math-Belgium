import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapesA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import type { ExerciceDPI } from "./index";
import { donnees, etapesDPI } from "./etapes";

/** `64gen50` (copie de `56gen160`) : point de percée (r, ou k pour la droite AB), position d'une droite et d'un plan. */
export const DEFINITION_DPI_64: DefinitionEcrans<ExerciceDPI, string> = definitionEtapesA<ExerciceDPI>({ etapes: etapesDPI, consigneGenerale: donnees });
