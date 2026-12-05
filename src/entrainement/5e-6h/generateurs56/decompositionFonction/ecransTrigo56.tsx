import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import { normaliserLigneDecomposition } from "../../../5e-4h/moteur5e/verificationDecompositionFonction";
import { EtapeDecompositionFonction } from "./composants/EtapeDecompositionFonction";
import type { ExerciceTrigoDecomp, PhaseTrigo } from "./trigo56";

/**
 * 56gen52 `etagesTrigo` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : les étages passent
 * par l'écran de la copie de 5gen2 (`EtapeDecompositionFonction` : consigne « Décompose f(x) en fonctions
 * intermédiaires… », lignes « g(x) = » avec aperçu, « + Ajouter une fonction », ligne « Saisie : sqrt(…) ou √… »,
 * « ex : 5x+7 », message `MESSAGES_ILLISIBLE_FONCTIONS.decomposition`) — le nombre d'étages n'est plus annoncé.
 * Chaîne des valeurs : un champ par valeur (« u(1,2) ≈ »), « ex : 12,345 » (hors tirages : valeurs au millième
 * d'un calcul en radians), message `MESSAGES_ILLISIBLE_FONCTIONS.nombre`.
 */

/** Lignes écrites avec |…|, ∛, ÷ (acceptées par l'écran d'origine) → syntaxe de l'évaluateur de la famille. */
const versMoteur = (lignes: string[]) => lignes.map((x) => normaliserLigneDecomposition(x));

export function rendreEcranTrigoDecomp(ctx: ContexteVoie1<ExerciceTrigoDecomp, PhaseTrigo>) {
  const e = ctx.exercice;
  if (ctx.phase === "etages")
    return (
      <EtapeDecompositionFonction
        exercice={undefined as never}
        surMesure={{
          enTete: ctx.enTete,
          aides: ctx.aides,
          illisible: (v) => ctx.illisible(versMoteur(v)),
          cible: (v) => ctx.cible(versMoteur(v)),
        }}
        tentativesUtilisees={ctx.tentativesUtilisees}
        tentativesMax={ctx.tentativesMax}
        niveauAide={ctx.niveauAide}
        niveauAideMax={ctx.niveauAideMax}
        onActiverAide={ctx.onActiverAide}
        onValider={(v) => ctx.valider(versMoteur(v))}
        validation={ctx.validation}
      />
    );
  const m = ctx.def.mode(e, "chaine");
  const champs = m.type === "champs" ? m.champs : [];
  return ecranChamps(ctx, {
    consigne: fr(ctx.def.consigne(e, "chaine")),
    champs: champs.map((c) => ({ label: c.labelLatex ?? c.label, placeholder: "ex : 12,345" })),
    texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
  });
}
