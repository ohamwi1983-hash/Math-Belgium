import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExercicePR } from "./index";
import { donnees, etapesPR } from "./etapes";

/** `56gen132` : point image, symétrique, ou défini par AM = k·BC. */
export const DEFINITION_PR: DefinitionEcrans<ExercicePR, string> = definitionEtapes<ExercicePR>({ etapes: etapesPR, consigneGenerale: donnees });
