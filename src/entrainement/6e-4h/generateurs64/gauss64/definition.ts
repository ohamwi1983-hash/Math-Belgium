import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../../../5e-6h/generateurs56/communSystemes";
import { avecParametresManuel } from "../../commun64/parametresManuel64";
import type { ExerciceGL } from "./index";
import { donnees, etapesGL } from "./etapes";

/** `64gen52` (copie de `56gen170`) : opérations sur les lignes et nouvelle ligne, ensemble des solutions (paramètres r, s du
 * manuel 4h), interprétation. */
export const DEFINITION_GL_64: DefinitionEcrans<ExerciceGL, string> = avecParametresManuel(definitionSysteme<ExerciceGL>({ etapes: etapesGL, consigneGenerale: donnees }));
