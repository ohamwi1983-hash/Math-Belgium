import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceCP } from "./index";
import { donnees, etapesCP } from "./etapes";

/** `56gen137` : points coplanaires (paramètre m), vecteurs coplanaires (r, s, contrôle de la troisième composante). */
export const DEFINITION_CP: DefinitionEcrans<ExerciceCP, string> = definitionEtapes<ExerciceCP>({ etapes: etapesCP, consigneGenerale: donnees });
