// Copie 5e (6h) de `5e-4h/moteur5e/sessionParametresSinusoideGraphique.ts` (56gen36 ← 5gen9, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen9 ("Paramètres d'une fonction sinusoïdale — lecture
 * graphique"). N'importe jamais rien de `src/generateurs5e/` — voir
 * `sessionParametresSinusoideGraphique.test.ts` pour la preuve avec un exercice factice défini
 * localement. Séquence FIXE à 5 écrans (b, A, T, f, φ), jamais de saut conditionnel.
 */
import type { ExerciceParametresSinusoideGraphique } from "../../../../5e-4h/core5e/parametresSinusoideGraphique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../5e-4h/moteur5e/typesParametresSinusoideGraphique";
import type { EtatSessionParametresSinusoideGraphique, ResultatExerciceParametresSinusoideGraphique } from "../../../../5e-4h/moteur5e/typesParametresSinusoideGraphique";
import { diagnostiquerPhaseParametresSinusoideGraphique } from "./verificationParametresSinusoideGraphique";

const POINTS_DE_BASE = 100;

/** Chaque écran a exactement 2 niveaux d'aide — spec explicite. */
export const NIVEAU_AIDE_MAX_SINUSOIDE_GRAPHIQUE = 2;

function etatInitial(
  exercice: ExerciceParametresSinusoideGraphique,
): Pick<
  EtatSessionParametresSinusoideGraphique,
  | "exerciceCourant"
  | "phase"
  | "etapeCourante"
  | "niveauAide"
  | "scoreDecalagePartiel"
  | "decalageRevele"
  | "scoreAmplitudePartiel"
  | "amplitudeRevele"
  | "scorePeriodePartiel"
  | "periodeRevele"
  | "scorePulsationPartiel"
  | "pulsationRevele"
  | "scoreFrequencePartiel"
  | "frequenceRevele"
  | "scorePhiPartiel"
  | "phiRevele"
> {
  return {
    exerciceCourant: exercice,
    phase: phaseInitiale(),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoreDecalagePartiel: null,
    decalageRevele: false,
    scoreAmplitudePartiel: null,
    amplitudeRevele: false,
    scorePeriodePartiel: null,
    periodeRevele: false,
    scorePulsationPartiel: null,
    pulsationRevele: false,
    scoreFrequencePartiel: null,
    frequenceRevele: false,
    scorePhiPartiel: null,
    phiRevele: false,
  };
}

export function demarrerSessionParametresSinusoideGraphique(reglages: ReglagesSession5e, generateur: () => ExerciceParametresSinusoideGraphique): EtatSessionParametresSinusoideGraphique {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionParametresSinusoideGraphique): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionParametresSinusoideGraphique): EtatSessionParametresSinusoideGraphique {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_SINUSOIDE_GRAPHIQUE) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionParametresSinusoideGraphique, resultat: ResultatExerciceParametresSinusoideGraphique, revele: boolean): EtatSessionParametresSinusoideGraphique {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

export function soumettreReponseParametresSinusoideGraphique(etat: EtatSessionParametresSinusoideGraphique, texte: string): EtatSessionParametresSinusoideGraphique {
  if (etat.terminee) throw new Error("soumettreReponseParametresSinusoideGraphique : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  const etapeCourante = soumettreEtapeTentatives<string>(etat.etapeCourante, texte, {
    ...reglagesEtape(etat),
    verifier: (t) => diagnostiquerPhaseParametresSinusoideGraphique(exercice, phase, t) === "correct",
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const phaseSuivante = phaseApres(phase);

  if (phaseSuivante === "termine") {
    return cloturerExerciceOuSuivant(
      etat,
      {
        exercice,
        scoreDecalage: etat.scoreDecalagePartiel as number,
        scoreAmplitude: etat.scoreAmplitudePartiel as number,
        scorePeriode: etat.scorePeriodePartiel as number,
        scorePulsation: etat.scorePulsationPartiel as number,
        scoreFrequence: etat.scoreFrequencePartiel as number,
        scorePhi: etat.scorePhiPartiel as number,
        scoreDephasage: score,
      },
      revele,
    );
  }

  const partielsMisAJour: Partial<EtatSessionParametresSinusoideGraphique> = {};
  if (phase === "decalage") {
    partielsMisAJour.scoreDecalagePartiel = score;
    partielsMisAJour.decalageRevele = revele;
  } else if (phase === "amplitude") {
    partielsMisAJour.scoreAmplitudePartiel = score;
    partielsMisAJour.amplitudeRevele = revele;
  } else if (phase === "periode") {
    partielsMisAJour.scorePeriodePartiel = score;
    partielsMisAJour.periodeRevele = revele;
  } else if (phase === "pulsation") {
    partielsMisAJour.scorePulsationPartiel = score;
    partielsMisAJour.pulsationRevele = revele;
  } else if (phase === "frequence") {
    partielsMisAJour.scoreFrequencePartiel = score;
    partielsMisAJour.frequenceRevele = revele;
  } else if (phase === "phi") {
    partielsMisAJour.scorePhiPartiel = score;
    partielsMisAJour.phiRevele = revele;
  }

  return { ...etat, ...partielsMisAJour, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereEtapeRevelee: revele };
}
