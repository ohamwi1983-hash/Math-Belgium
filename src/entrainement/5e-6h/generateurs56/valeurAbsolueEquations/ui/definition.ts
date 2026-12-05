import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceAbsolue, PhaseAbsolue } from "../core/types";
import { aide1, aide2, consigne, consigneGenerale, estChoix, explication, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { approchee, aReprendre, bonneOption, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeAbsolue } from "../corrigeDetaille";
import { lignesVersTexte } from "../../../../5e-4h/ui5e/ensembleGuideTexte";

/** Intervalles construits (écran « intervalles » du socle, inéquations) → texte lu comme l'ensemble tapé d'avant. */
const lu = (p: PhaseAbsolue, v: string[]): string[] => (p === "ensemble" && v.some((x) => x.includes("\u0001") || x === "\u0002vide") ? [lignesVersTexte(v)] : v);

/** `56gen18` : traduction (choix fermé) puis ensemble des solutions (champ libre) ; deuxAbsolues : deux
 * solutions puis l'ensemble. */
export const DEFINITION_ABSOLUE: DefinitionEcrans<ExerciceAbsolue, PhaseAbsolue> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer: (e, p, v) => diagnostiquer(e, p, lu(p, v)),
  aReprendre: (e, p, v) => aReprendre(e, p, lu(p, v)),
  approchee: (e, p, v) => approchee(e, p, lu(p, v)),
  piege: (e, p, v) => piege(e, p, lu(p, v)),
  piegeChoixRevele: true,
  bonneOption: (e) => bonneOption(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix: (e) => explication(e),
  correction: correctionDetailleeAbsolue,
};
