import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, ecranChoixDef, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import type { ExerciceFractale, PhaseFractale } from "./fractales";

/**
 * 56gen8 `koch`, `sierpinski` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans
 * de la copie de 5gen17 (`EtapeChampSimpleClassique` : « étiquette = [champ] », placeholder de la copie
 * « ex : 12, -3/2... » ; `EtapeQCMClassique` : choix en une colonne). L'unité va dans l'étiquette
 * (« P₄ (cm) = »), le facteur de A₀ s'écrit « lim Aₙ / A₀ = » (plus de « (en × A₀) » collé par le socle).
 */

const EX = "ex : 12, -3/2...";

function etiquette(e: ExerciceFractale, p: PhaseFractale): string {
  if (p === "nombre") return e.famille56 === "koch" ? `N_{${e.n}} =` : `T_{${e.n}} =`;
  if (p === "perimetre") return `P_{${e.n}}\\ (\\text{cm}) =`;
  if (p === "aire") return `A_{${e.n}}\\ (\\text{cm}^2) =`;
  return "\\dfrac{\\lim A_n}{A_0} =";
}

export function rendreEcranFractales(ctx: ContexteVoie1<ExerciceFractale, PhaseFractale>) {
  const { exercice: e, phase: p } = ctx;
  if (p === "limitePerimetre" || p === "limites") return ecranChoixDef(ctx);
  return ecranChamps(ctx, {
    consigne: fr(ctx.def.consigne(e, p)),
    champs: [{ label: etiquette(e, p), placeholder: EX }],
    texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
  });
}
