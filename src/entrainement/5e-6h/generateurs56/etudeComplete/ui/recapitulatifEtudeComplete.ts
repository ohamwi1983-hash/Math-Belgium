// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifEtudeComplete.ts` (56gen64 ← 5gen24, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { ordreComplet } from "../moteur/typesEtudeComplete";
import type { EtatSessionEtudeComplete } from "../moteur/typesEtudeComplete";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { estPhaseTexteSimple, formatReponseAttendueTexte, formatReponseAttenduePhaseLatex, labelPhase } from "./formatEtudeComplete";

/**
 * Construit le récapitulatif des phases déjà closes de l'exercice en cours (5gen24, "Étude
 * complète") — une entrée par phase de `ordreComplet(etat.exerciceCourant)` (pipeline linéaire à
 * longueur VARIABLE — 1 ou 2 exclusions, point vide optionnel, coefficient directeur optionnel,
 * cas spécial optionnel, voire la seule phase "constructionInverse" pour la variante bonus —
 * jamais un ordre fixe reconstitué à la main, voir l'en-tête de `moteur5e/typesEtudeComplete.ts`)
 * dont le score est déjà connu (`etat.scoresPartiels[phase] !== undefined`), dans l'ordre. Le
 * moteur ne trackait, à l'origine, que `derniereEtapeRevelee` (générique, pas un booléen par
 * phase) — on retrouve donc le verdict par phase via l'heuristique `scoresPartiels[phase] === 0 ⟺
 * révélée` (seul cas où `soumettreEtapeTentatives` renvoie exactement 0, voir
 * `moteur/etapeTentatives.ts` ; aucune pénalité d'aide n'étant plus appliquée, une réussite vaut toujours
 * `pointsDeBase` : l'équivalence est exacte).
 *
 * Même distinction texte simple/LaTeX que `reponseAttendueEtudeComplete` dans `App5gen24.tsx` :
 * "constructionInverse" (`estPhaseTexteSimple`, seule phase de la variante bonus) affiche le texte
 * des 2 propriétés demandées (`formatReponseAttendueTexte`, texte brut), les autres phases
 * (variante "etude") réutilisent `formatReponseAttenduePhaseLatex` (même source que la validation
 * inline) — plusieurs fragments d'une même phase joints par `\quad` (même convention que
 * `recapitulatifEquationRationnelle.ts`, 4e). Le libellé vient de `labelPhase(phase)`, seule
 * source déjà partagée avec la consigne d'écran.
 */
export function calculerRecapitulatifEtudeComplete(etat: EtatSessionEtudeComplete): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const entrees: EntreeRecapitulatif[] = [];

  for (const phase of ordreComplet(exercice)) {
    const score = etat.scoresPartiels[phase];
    if (score === undefined) continue;
    const revele = score === 0;
    const libelle = labelPhase(phase);

    if (estPhaseTexteSimple(exercice, phase)) {
      entrees.push({ libelle, estLatex: false, valeur: formatReponseAttendueTexte(exercice, phase), revele });
      continue;
    }

    // Garde défensive jamais atteinte en pratique : `estPhaseTexteSimple` est déjà vraie pour
    // TOUTE phase de la variante "constructionInverse" (voir sa définition) — ce `continue` ne
    // fait donc que satisfaire le narrowing TypeScript de `ExerciceEtudeCompletePipeline`.
    if (exercice.mode !== "etude") continue;

    const valeur = formatReponseAttenduePhaseLatex(exercice, phase).join(" \\quad ");
    // L'ancien écran « Conclusion » du point vide est supprimé (décision I) : sa phrase est ici.
    entrees.push({ libelle, estLatex: true, valeur: phase === "pointVideLimite" ? `${valeur}\\quad\\text{— point vide : pas d'AV, hors domaine}` : valeur, revele });
  }

  return entrees;
}
