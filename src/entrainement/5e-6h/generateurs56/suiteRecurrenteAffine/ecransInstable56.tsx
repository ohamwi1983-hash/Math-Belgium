import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, ecranChoixDef, l, t } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import { MESSAGES_ILLISIBLE_LIMITES } from "../../../5e-4h/ui5e/retoursLimites";
import type { ExerciceInstable, PhaseInstable } from "./instable";

/**
 * 56gen12 `instable` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie
 * de 5gen19 (`EtapeTermesSuccessifs` / `EtapeRegimePermanent` : « étiquette = [champ] » sur une ligne). La forme
 * attendue est dans la consigne (« valeur exacte, une fraction »), le placeholder est un EXEMPLE hors tirages
 * (dénominateurs des tirages : 3, 6, 7, 9, 11, 28 ; aucun 13/11 ni 3/7 possible).
 */

export function rendreEcranInstable(ctx: ContexteVoie1<ExerciceInstable, PhaseInstable>) {
  const { exercice: e, phase: p } = ctx;
  if (p === "comportement") return ecranChoixDef(ctx);
  if (p === "u2")
    return ecranChamps(ctx, {
      consigne: [t("Calcule la valeur exacte de "), l("u_2"), t(" (une fraction).")],
      champs: [{ label: "u_2 =", placeholder: "ex : 13/11" }],
      texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
      texteApprochee: MESSAGES_ILLISIBLE_LIMITES.approchee,
    });
  if (p === "facteur")
    return ecranChamps(ctx, {
      consigne: [t("Détermine le nombre k tel que "), l("e_{n+1}=k\\cdot e_n"), t(".")],
      champs: [{ label: "k =", placeholder: "ex : 3/7" }],
      texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
    });
  return ecranChamps(ctx, {
    consigne: [t("Calcule "), l("e_1"), t(" puis "), l(`e_{${e.n}}`), t(" (valeur approchée à 1 % près, avec son signe).")],
    champs: [{ label: `e_{${e.n}}\\approx`, placeholder: "ex : −0,0007" }],
    texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
  });
}
