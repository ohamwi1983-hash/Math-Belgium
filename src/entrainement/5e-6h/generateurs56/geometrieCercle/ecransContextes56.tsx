import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, ecranChoixDef, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceContexte56, PhaseContexte56 } from "./contextes56";

/**
 * 56gen32 `terrainJeu`, `fragmentPlat` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) :
 * écrans de la copie de 5gen12 (`EtapeChampGeometrieCercle` : « étiquette = [champ] », placeholders de la copie
 * « ex : 0,05 » pour un angle et « ex : 2345,6 » sinon — hors tirages : angles ≥ 20°, longueurs et aires
 * < 800), messages `MESSAGES_ILLISIBLE_TRIG` de la copie (`RetourSaisieTrig`).
 */

const CHAMPS: Record<Exclude<PhaseContexte56, "verdict">, { label: string; nature: "longueur" | "aire" | "angleDeg" }> = {
  hauteur: { label: "|PH|\\ (\\text{m}) =", nature: "longueur" },
  rayon: { label: "|OP|\\ (\\text{m}) =", nature: "longueur" },
  angle: { label: "\\widehat{POP'}\\ (\\text{degrés}) =", nature: "angleDeg" },
  aire: { label: "\\mathcal{A}\\ (\\text{m}^2) =", nature: "aire" },
  rayonPlat: { label: "R\\ (\\text{cm}) =", nature: "longueur" },
  anglePlat: { label: "\\theta\\ (\\text{degrés}) =", nature: "angleDeg" },
  arc: { label: "s\\ (\\text{cm}) =", nature: "longueur" },
  perimetre: { label: "P\\ (\\text{cm}) =", nature: "longueur" },
};

export function rendreEcranContextes56(ctx: ContexteVoie1<ExerciceContexte56, PhaseContexte56>) {
  const { exercice: e, phase: p } = ctx;
  if (p === "verdict") return ecranChoixDef(ctx);
  const c = CHAMPS[p];
  return ecranChamps(ctx, {
    consigne: fr(ctx.def.consigne(e, p)),
    champs: [{ label: c.label, placeholder: c.nature === "angleDeg" ? "ex : 0,05" : "ex : 2345,6" }],
    texteIllisible: MESSAGES_ILLISIBLE_TRIG[c.nature],
  });
}
