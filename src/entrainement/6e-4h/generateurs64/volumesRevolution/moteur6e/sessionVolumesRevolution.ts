// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/sessionVolumesRevolution.ts` (64gen24, « Intégrales et primitives »).
import type { ExerciceVolumesRevolution } from "../../../../6e-6h/core6e/volumesRevolution.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../6e-6h/moteur6e/typesVolumesRevolution";
import type { EtatSessionVolumesRevolution, PhaseVolumesRevolution, ResultatExerciceVolumesRevolution } from "../../../../6e-6h/moteur6e/typesVolumesRevolution";
import { verifierEcran } from "./verificationVolumesRevolution";

/**
 * Couche B (6e) — moteur de session pour `6gen27`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionVolumesRevolution.test.ts` (fixtures locales factices) et
 * `generateurs6e/volumesRevolution/session.integration.test.ts` pour la preuve. Mirroir structurel
 * de `sessionCalculAires.ts` (6gen26), jamais importé (chaque générateur garde son propre moteur de
 * session — CLAUDE.md, "Pas de moteur de session unifié").
 *
 * **UNE SEULE fonction de soumission** (`soumettreReponseEcran(etat, valeurs)`) — `etat.phase` porte
 * déjà l'information de "quel écran", `verifierEcran` (dispatcher générique) sait déjà quoi
 * vérifier.
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur les 3 écrans qui en prévoient (spec explicite : aEcran1/bEcran2 — écran
 * "développer f(x)²" identique entre A et B —, cEcran3, dEcran3 — les autres écrans n'en ont pas
 * prévu). `NIVEAU_AIDE_MAX` reste commun à 2 (plafond global) : un écran sans aide prévue expose
 * `aideNiveau1/2` à `max=0` côté `ui6e/formatVolumesRevolution.ts` (convention "max=0 → pas de
 * bouton", CLAUDE.md) — jamais un plafond variable par écran ici (resterait à gérer côté UI de
 * toute façon). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceVolumesRevolution,
): Pick<EtatSessionVolumesRevolution, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "aidePartiels" | "derniereTransitionRevelee"> {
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

export function demarrerSessionVolumesRevolution(reglages: ReglagesSession6e, generateur: () => ExerciceVolumesRevolution): EtatSessionVolumesRevolution {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Écran à choix fermé (ordre des deux courbes) : UN SEUL essai — audit chapitre 4 de 6e, point 9. */
const PHASES_CHOIX_FERME: PhaseVolumesRevolution[] = ["cEcran2"];

export function tentativesMaxCourant(etat: EtatSessionVolumesRevolution): number {
  return PHASES_CHOIX_FERME.includes(etat.phase) ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionVolumesRevolution): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxCourant(etat) };
}

export function activerAideSuivante(etat: EtatSessionVolumesRevolution): EtatSessionVolumesRevolution {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionVolumesRevolution, resultat: ResultatExerciceVolumesRevolution): EtatSessionVolumesRevolution {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionVolumesRevolution, valeurs: string[]): EtatSessionVolumesRevolution {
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
  const scoresPartiels: Partial<Record<PhaseVolumesRevolution, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseVolumesRevolution, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const aidePartiels: Partial<Record<PhaseVolumesRevolution, boolean>> = { ...etat.aidePartiels, [phaseCourante]: etat.niveauAide > 0 };
  const phaseSuivante = phaseApres(phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceVolumesRevolution = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant({ ...etat, revelesPartiels, aidePartiels }, resultat), derniereTransitionRevelee: revele };
  }

  return {
    ...etat,
    scoresPartiels,
    revelesPartiels,
    aidePartiels,
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    phase: phaseSuivante,
    derniereTransitionRevelee: revele,
  };
}
