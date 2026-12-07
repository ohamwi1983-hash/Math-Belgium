// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifLectureGraphiqueDerivees.ts` (56gen90 ← 5gen30, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { formatTermesParEcran, LIBELLE_ECRAN_LECTURE_GRAPHIQUE_DERIVEES } from "./formatLectureGraphiqueDerivees";
import type { EtatSessionLectureGraphiqueDerivees } from "../moteur/typesLectureGraphiqueDerivees";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";

/**
 * Récapitulatif "Ce qu'on sait déjà" pour 5gen30 — une entrée par écran déjà clos (les écrans sans
 * objet n'apparaissent pas), avec la réponse ATTENDUE de cet écran (même formateur que la validation).
 * Icône ✓/✗ pilotée par `etat.revelesPartiels[écran]`.
 */
export function calculerRecapitulatifLectureGraphiqueDerivees(etat: EtatSessionLectureGraphiqueDerivees): EntreeRecapitulatif[] {
  return formatTermesParEcran(etat.exerciceCourant, etat.terminee ? "termine" : etat.phase).map(({ ecran, termes }) => ({
    libelle: LIBELLE_ECRAN_LECTURE_GRAPHIQUE_DERIVEES[ecran],
    estLatex: true,
    valeur: termes.join(" \\quad "),
    ...(termes.length > 1 ? { valeurs: termes } : {}),
    revele: etat.revelesPartiels[ecran] ?? false,
  }));
}
