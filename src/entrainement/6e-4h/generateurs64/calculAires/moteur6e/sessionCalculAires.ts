// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/sessionCalculAires.ts` (64gen22, « Intégrales et primitives »).
import type { ExerciceCalculAires } from "../../../../6e-6h/core6e/calculAires.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../6e-6h/moteur6e/typesCalculAires";
import type { EtatSessionCalculAires, PhaseCalculAires, ResultatExerciceCalculAires } from "../../../../6e-6h/moteur6e/typesCalculAires";
import { verifierEcran } from "./verificationCalculAires";

/**
 * Couche B (6e) — moteur de session pour `6gen26`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionCalculAires.test.ts` (fixtures locales factices) et
 * `generateurs6e/calculAires/session.integration.test.ts` pour la preuve. Mirroir structurel de
 * `sessionCalculPrimitives.ts` (6gen23), jamais importé (chaque générateur garde son propre moteur
 * de session — CLAUDE.md, "Pas de moteur de session unifié").
 *
 * **UNE SEULE fonction de soumission** (`soumettreReponseEcran(etat, valeurs)`) — `etat.phase` porte
 * déjà l'information de "quel écran", `verifierEcran` (dispatcher générique) sait déjà quoi
 * vérifier.
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur les écrans qui en prévoient (spec explicite : écran 1 famille B, écran 4
 * famille C, écran 2 famille D — les autres écrans n'en ont pas prévu). `NIVEAU_AIDE_MAX` reste
 * commun à 2 (plafond global) : un écran sans aide prévue expose `aideNiveau1/2` à `max=0`
 * ponctuellement côté `ui6e/formatCalculAires.ts` (convention "max=0 → pas de bouton", CLAUDE.md) —
 * jamais un plafond variable par écran ici (resterait à gérer côté UI de toute façon). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceCalculAires,
): Pick<EtatSessionCalculAires, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "aidePartiels" | "derniereTransitionRevelee"> {
  return {
    exerciceCourant: exercice,
    phase: phaseInitiale(exercice),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
    aidePartiels: {},
    derniereTransitionRevelee: false,
  };
}

export function demarrerSessionCalculAires(reglages: ReglagesSession6e, generateur: () => ExerciceCalculAires): EtatSessionCalculAires {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Écrans à choix fermé gagnables par élimination (signe f ≥ 0 / f ≤ 0, ordre des deux courbes) :
 * UN SEUL essai (convention du site, audit chapitre 4 de 6e, point 9) — sinon le 2e essai donne la
 * réponse à coup sûr. */
const PHASES_CHOIX_FERME: PhaseCalculAires[] = ["aEcran1", "bEcran2", "cEcran2", "dEcran2"];

export function tentativesMaxCourant(etat: EtatSessionCalculAires): number {
  return PHASES_CHOIX_FERME.includes(etat.phase) ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionCalculAires): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxCourant(etat) };
}

export function activerAideSuivante(etat: EtatSessionCalculAires): EtatSessionCalculAires {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionCalculAires, resultat: ResultatExerciceCalculAires): EtatSessionCalculAires {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionCalculAires, valeurs: string[]): EtatSessionCalculAires {
  if (etat.terminee) throw new Error("soumettreReponseEcran : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const phaseCourante = etat.phase;

  const etapeCourante = soumettreEtapeTentatives<string[]>(etat.etapeCourante, valeurs, {
    ...reglagesEtape(etat),
    verifier: (r) => verifierEcran(exercice, phaseCourante, r),
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante, derniereTransitionRevelee: false };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels: Partial<Record<PhaseCalculAires, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseCalculAires, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const aidePartiels: Partial<Record<PhaseCalculAires, boolean>> = { ...etat.aidePartiels, [phaseCourante]: etat.niveauAide > 0 };
  const phaseSuivante = phaseApres(phaseCourante, exercice);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceCalculAires = { exercice, scores: scoresPartiels, revelesPartiels };
    return { ...cloturerExerciceOuSuivant({ ...etat, revelesPartiels, aidePartiels }, resultat), derniereTransitionRevelee: revele };
  }

  return { ...etat, scoresPartiels, revelesPartiels, aidePartiels, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereTransitionRevelee: revele };
}
