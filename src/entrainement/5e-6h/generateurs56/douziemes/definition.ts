import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDouziemes } from "./index";
import type { PhaseDouziemes } from "./format";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, PHASES_DOUZIEMES, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeDouziemes } from "./corrigeDetaille";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { fin } from "./index";
import { heureT, mL } from "./format";

/** Quatre écrans à champs (socle partagé `AppEcransTrigo`) ; tableau des deux marées sous l'énoncé. */
export const DEFINITION_DOUZIEMES: DefinitionEcrans<ExerciceDouziemes, PhaseDouziemes> = {
  phases: () => PHASES_DOUZIEMES,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  tableau: (e) => {
    const lignes = e.variante === "montante"
      ? [["Basse mer", heureT(e.debut), mL(e.basse)], ["Pleine mer", heureT(fin(e)), mL(e.pleine)]]
      : [["Pleine mer", heureT(e.debut), mL(e.pleine)], ["Basse mer", heureT(fin(e)), mL(e.basse)]];
    return {
      entetes: [[tx("État de la marée")], [tx("Heure")], [tx("Hauteur d'eau")]],
      lignes: lignes.map((l) => [l[0], l[1], l[2].replace("\\ \\text{m}", " m").replace("{,}", ",")]),
    };
  },
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDouziemes,
  apercuEnonce: (e) => [tx(`${e.variante === "montante" ? "Basse mer" : "Pleine mer"} ${heureT(e.debut)}, `), lx(mL(e.variante === "montante" ? e.basse : e.pleine)), tx(` → ${heureT(fin(e))}, `), lx(mL(e.variante === "montante" ? e.pleine : e.basse))],
};
