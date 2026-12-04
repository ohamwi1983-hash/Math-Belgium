// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifLimitesContexte.ts` (56gen63 ← 5gen23, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { ordreComplet } from "../moteur/typesLimitesContexte";
import type { EtatSessionLimitesContexte } from "../moteur/typesLimitesContexte";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { estPhaseQCM, formatReponseAttendueTexte, formatReponseAttenduePhaseLatex, labelPhase } from "./formatLimitesContexte";

/**
 * Construit le récapitulatif des phases déjà closes de l'exercice en cours (5gen23, "Limites et
 * asymptotes en contexte") — une entrée par phase de `ordreComplet(etat.exerciceCourant)`
 * (séquence RÉELLE, propre à la famille du tirage — 4 familles fixes, jamais un ordre reconstitué
 * à la main) dont le score est déjà connu (`etat.scoresPartiels[phase] !== undefined`), dans
 * l'ordre. Le moteur ne trackait, à l'origine, que `derniereEtapeRevelee` (générique, pas un
 * booléen par phase) — on retrouve donc le verdict par phase via l'heuristique
 * `scoresPartiels[phase] === 0 ⟺ révélée` (seul cas où `soumettreEtapeTentatives` renvoie
 * exactement 0, voir `moteur/etapeTentatives.ts` ; aucune pénalité d'aide n'étant plus appliquée, une réussite vaut toujours
 * `pointsDeBase` : l'équivalence est exacte).
 *
 * Même distinction QCM/LaTeX que `reponseAttendueLimitesContexte` dans `App5gen23.tsx` :
 * "interpreter"/"vaSens" (`estPhaseQCM`) affichent le texte de l'option correcte
 * (`formatReponseAttendueTexte`, texte brut), les autres phases réutilisent
 * `formatReponseAttenduePhaseLatex` (même source que la validation inline) — plusieurs fragments
 * d'une même phase joints par `\quad` (même convention que `recapitulatifEquationRationnelle.ts`,
 * 4e). Le libellé vient de `labelPhase(exercice, phase)`, seule source déjà partagée avec la
 * consigne d'écran.
 */
export function calculerRecapitulatifLimitesContexte(etat: EtatSessionLimitesContexte): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const entrees: EntreeRecapitulatif[] = [];

  for (const phase of ordreComplet(exercice)) {
    const score = etat.scoresPartiels[phase];
    if (score === undefined) continue;
    const revele = score === 0;
    const libelle = labelPhase(exercice, phase);

    if (estPhaseQCM(phase)) {
      entrees.push({ libelle, estLatex: false, valeur: formatReponseAttendueTexte(exercice, phase) ?? "", revele });
      continue;
    }

    entrees.push({ libelle, estLatex: true, valeur: formatReponseAttenduePhaseLatex(exercice, phase).join("\\quad "), revele });
  }

  return entrees;
}
