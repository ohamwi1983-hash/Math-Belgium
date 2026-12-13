import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { definitionEtapes } from "../communVectorielle/etapes";
import type { ExerciceSS } from "./index";
import { donnees, etapesSS } from "./etapes";

/** `56gen134` : somme réduite désignée sur la figure (vecteur : origine puis extrémité), comparaison. */
export const DEFINITION_SS: DefinitionEcrans<ExerciceSS, string> = definitionEtapes<ExerciceSS>({ etapes: etapesSS, consigneGenerale: donnees, figure: (e) => e.svg });
