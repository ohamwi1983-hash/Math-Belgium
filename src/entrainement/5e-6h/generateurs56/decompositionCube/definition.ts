import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceDC3 } from "./index";
import { donnees, etapesDC3 } from "./etapes";

/** `56gen140` : décomposition selon AB, AD, AE — figure du solide sous l'énoncé. */
export const DEFINITION_DC3: DefinitionEcrans<ExerciceDC3, string> = definitionEtapes<ExerciceDC3>({ etapes: etapesDC3, consigneGenerale: donnees, figure: (e) => e.svg });
