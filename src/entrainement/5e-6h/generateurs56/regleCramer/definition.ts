import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionSysteme } from "../communSystemes";
import type { ExerciceCR } from "./index";
import { donnees, etapesCR } from "./etapes";

/** `56gen171` : |A|, |A₁|, |A₂|, (|A₃|), solution. */
export const DEFINITION_CR: DefinitionEcrans<ExerciceCR, string> = definitionSysteme<ExerciceCR>({ etapes: etapesCR, consigneGenerale: donnees });
