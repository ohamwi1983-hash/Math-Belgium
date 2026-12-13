import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceCE } from "./index";
import { donnees, etapesCE } from "./etapes";

/** `56gen131` : coordonnées d'un sommet, milieu d'un segment, distance — figure du repère sous l'énoncé. */
export const DEFINITION_CE: DefinitionEcrans<ExerciceCE, string> = definitionEtapes<ExerciceCE>({
  etapes: etapesCE,
  consigneGenerale: donnees,
  figure: (e) => e.svg,
});
