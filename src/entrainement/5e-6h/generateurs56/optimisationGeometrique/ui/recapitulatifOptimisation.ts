// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifOptimisation.ts` (56gen96 ← 5gen32, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionOptimisation } from "../moteur/typesOptimisationGeometrique";
import { ordreEcransOptimisation } from "../moteur/typesOptimisationGeometrique";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { formatReponseAttendueEcranLatex, LIBELLE_ECRAN } from "./formatOptimisationGeometrique";

/**
 * Construit le récapitulatif (« Ce qu'on sait déjà ») des écrans déjà clos de l'exercice en cours
 * (5gen32). Icône (✓/✗) pilotée par `etat.revelesPartiels[ecran]`. Chaque entrée affiche la VRAIE
 * réponse attendue de l'écran (`formatReponseAttendueEcranLatex`) — jamais la dernière saisie de
 * l'élève, qui pouvait être fausse ou mal écrite (erreur KaTeX rouge, mots collés : audit 5e ch. 5,
 * point 12). Les écrans suivants s'appuient ainsi toujours sur des valeurs correctes.
 */
export function calculerRecapitulatifOptimisation(etat: EtatSessionOptimisation): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const entrees: EntreeRecapitulatif[] = [];

  for (const ecran of ordreEcransOptimisation(exercice)) {
    if (ecran === etat.phase) break;
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) continue;
    const valeur = formatReponseAttendueEcranLatex(exercice, ecran);
    if (valeur === "") continue;
    entrees.push({
      libelle: LIBELLE_ECRAN[ecran],
      estLatex: true,
      valeur,
      revele: etat.revelesPartiels[ecran] ?? false,
    });
  }

  return entrees;
}
