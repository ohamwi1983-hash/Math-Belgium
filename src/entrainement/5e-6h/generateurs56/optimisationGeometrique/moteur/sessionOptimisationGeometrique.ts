// Copie 5e (6h) de `5e-4h/moteur5e/sessionOptimisationGeometrique.ts` (56gen96 ← 5gen32, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen32 ("Optimisation géométrique"). N'importe jamais rien
 * de `src/generateurs5e/`.
 *
 * Séquence FIXE dès le tirage (`ordreEcransOptimisation`, dépend uniquement de
 * `exercice.famille`) — aucune branche réactive dépendant d'une réponse élève. Un SEUL point
 * d'entrée `soumettreReponseEcran` (au lieu d'une fonction par écran) — voir le commentaire
 * d'architecture dans `typesOptimisationGeometrique.ts` pour la justification de cet écart.
 */
import type { ExerciceOptimisation } from "../../../../5e-4h/core5e/optimisationGeometrique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { choixFermeErrone, refusSaisieOptimisation, verifierEcran } from "./verificationOptimisationGeometrique";
import { ecranApres, ecranInitial } from "./typesOptimisationGeometrique";
import type { EcranOptimisation, EtatSessionOptimisation, ResultatExerciceOptimisation } from "./typesOptimisationGeometrique";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_OPTIMISATION = 2;

export function niveauAideMaxOptimisation(): number {
  return NIVEAU_AIDE_MAX_OPTIMISATION;
}

function etatInitial(
  exercice: ExerciceOptimisation,
): Pick<
  EtatSessionOptimisation,
  "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "dernieresReponsesParEcran"
> {
  return {
    exerciceCourant: exercice,
    phase: ecranInitial(exercice),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
    dernieresReponsesParEcran: {},
  };
}

export function demarrerSessionOptimisation(reglages: ReglagesSession5e, generateur: () => ExerciceOptimisation): EtatSessionOptimisation {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionOptimisation): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionOptimisation): EtatSessionOptimisation {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_OPTIMISATION) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionOptimisation, resultat: ResultatExerciceOptimisation, revele: boolean): EtatSessionOptimisation {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

/** Point d'entrée UNIQUE (voir tête de fichier) — `reponses` doit porter EXACTEMENT les clés
 * attendues par `verificationOptimisationGeometrique.ts::diagnostiquerEcran` pour
 * (`etat.exerciceCourant`, `etat.phase`), voir `ui5e/formatOptimisationGeometrique.ts::champsEcran`. */
export function soumettreReponseEcran(etat: EtatSessionOptimisation, reponses: Record<string, string>): EtatSessionOptimisation {
  if (etat.terminee) throw new Error("soumettreReponseEcran : la session est déjà terminée");
  const phaseCourante: EcranOptimisation = etat.phase;
  const exercice = etat.exerciceCourant;
  // Lot B : une saisie illisible est refusée sans tentative (état inchangé).
  if (refusSaisieOptimisation(exercice, phaseCourante, reponses) !== null) return etat;

  // Un choix fermé faux clôt l'écran tout de suite (un seul essai sur un choix qui se gagnerait par
  // élimination) ; les champs à saisie libre gardent leurs tentatives.
  const reglages = reglagesEtape(etat);
  const etapeCourante = soumettreEtapeTentatives<Record<string, string>>(etat.etapeCourante, reponses, {
    ...reglages,
    tentativesMax: choixFermeErrone(exercice, phaseCourante, reponses) ? 1 : reglages.tentativesMax,
    verifier: (r) => verifierEcran(exercice, phaseCourante, r),
    revelerReponse: () => {},
  });
  const dernieresReponsesParEcran = { ...etat.dernieresReponsesParEcran, [phaseCourante]: reponses };
  if (!etapeCourante.terminee) return { ...etat, etapeCourante, dernieresReponsesParEcran };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const ecranSuivant = ecranApres(exercice, phaseCourante);

  if (ecranSuivant === "termine") {
    return cloturerExerciceOuSuivant({ ...etat, dernieresReponsesParEcran }, { exercice, scores: scoresPartiels, revelesPartiels }, revele);
  }
  return {
    ...etat,
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    phase: ecranSuivant,
    scoresPartiels,
    revelesPartiels,
    dernieresReponsesParEcran,
    derniereEtapeRevelee: revele,
  };
}
