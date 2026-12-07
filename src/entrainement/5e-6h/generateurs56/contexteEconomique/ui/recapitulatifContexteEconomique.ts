// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifContexteEconomique.ts` (56gen98 ← 5gen33, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionContexteEconomique } from "../moteur/typesContexteEconomique";
import { ordreEcransContexteEconomique } from "../moteur/typesContexteEconomique";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { formatReponseAttenduePhaseLatex, libelleEcran } from "./formatContexteEconomique";

/**
 * Construit le récapitulatif des écrans déjà clos de l'exercice en cours (5gen33). Le signal
 * "révélé" vient de `etat.revelesPartiels[ecran]`, peuplé depuis `etapeCourante.revelee` à la
 * clôture de chaque écran (`sessionContexteEconomique.ts::soumettreEcran`).
 * `ordreEcransContexteEconomique(exercice)` donne la séquence RÉELLE (5 écrans pour la famille "A",
 * 7 pour "B", 6 pour le bonus — fixée dès le tirage, voir `typesContexteEconomique.ts`) ; on
 * s'arrête à l'écran courant (pas encore clos). Réutilise `formatReponseAttenduePhaseLatex`, déjà
 * la seule source de vérité pour la réponse CONFIRMÉE par écran (même fonction que la bannière de
 * validation ET le bloc "état actuel" dans `App5gen33.tsx`/`formatTermesEtatActuelLatex`).
 */
export function calculerRecapitulatifContexteEconomique(etat: EtatSessionContexteEconomique): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const entrees: EntreeRecapitulatif[] = [];

  for (const ecran of ordreEcransContexteEconomique(exercice)) {
    if (ecran === etat.phase) break;
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) continue;
    const valeurs = formatReponseAttenduePhaseLatex(exercice, ecran);
    if (valeurs.length === 0) continue;
    entrees.push({
      libelle: libelleEcran(exercice, ecran),
      estLatex: true,
      valeur: valeurs.join(" \\quad "),
      ...(valeurs.length > 1 ? { valeurs } : {}),
      revele: etat.revelesPartiels[ecran] ?? false,
    });
  }

  return entrees;
}
