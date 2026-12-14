import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceCF } from "./index";
import { donnees, etapesCF } from "./etapes";

/** `56gen167` : mineur et cofacteur, développement selon la rangée la plus pratique, ordre 4. */
export const DEFINITION_CF: DefinitionEcrans<ExerciceCF, string> = definitionSysteme<ExerciceCF>({ etapes: etapesCF, consigneGenerale: donnees });
