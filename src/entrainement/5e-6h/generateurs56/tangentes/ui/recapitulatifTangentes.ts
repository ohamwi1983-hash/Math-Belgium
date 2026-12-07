// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifTangentes.ts` (56gen83 ← 5gen28, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionTangente } from "../moteur/typesTangentes";
import { ordreEcransTangente } from "../moteur/typesTangentes";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { formatReponseAttenduePhaseLatex, libelleEcranTangente } from "./formatTangentes";

/**
 * Construit le récapitulatif des écrans déjà clos de l'exercice en cours (5gen28). Icône (✓/✗)
 * pilotée par `etat.revelesPartiels[ecran]`, peuplé depuis `etapeCourante.revelee` à la clôture de
 * chaque écran (`sessionTangentes.ts`) — jamais `scoresPartiels[ecran] === 0` (point A, balayage
 * générique) : la pénalité d'aide multi-niveaux de ce générateur était soustraite (avant le retrait des pénalités) APRÈS le score de
 * tentatives puis plafonnée à 0, donc une réussite fortement aidée pouvait légitimement tomber à 0
 * et s'afficher à tort comme "révélée". `ordreEcransTangente(exercice)` donne la séquence RÉELLE
 * (2 ou 3 écrans selon `exercice.variante`, fixée dès le tirage — jamais une branche réactive, voir
 * `typesTangentes.ts`) ; on s'arrête à l'écran courant (pas encore clos). Réutilise
 * `formatReponseAttenduePhaseLatex`, déjà la seule source de vérité pour la réponse CONFIRMÉE par
 * écran (même fonction que la bannière de validation dans `App5gen28.tsx`).
 */
export function calculerRecapitulatifTangentes(etat: EtatSessionTangente): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const entrees: EntreeRecapitulatif[] = [];

  for (const ecran of ordreEcransTangente(exercice)) {
    if (ecran === etat.phase) break;
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) continue;
    const valeurs = formatReponseAttenduePhaseLatex(exercice, ecran);
    entrees.push({
      libelle: libelleEcranTangente(exercice, ecran),
      estLatex: true,
      valeur: valeurs.join(" \\quad "),
      ...(valeurs.length > 1 ? { valeurs } : {}),
      revele: etat.revelesPartiels[ecran] ?? false,
    });
  }

  return entrees;
}
