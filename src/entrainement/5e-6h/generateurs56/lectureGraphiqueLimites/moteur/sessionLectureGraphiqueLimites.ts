// Copie 5e (6h) de `5e-4h/moteur5e/sessionLectureGraphiqueLimites.ts` (56gen56 ← 5gen22, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen22 ("Limites et asymptotes, lecture graphique").
 * N'importe jamais rien de `src/generateurs5e/`.
 */
import type { ExerciceLectureGraphiqueLimites } from "../../../../5e-4h/core5e/lectureGraphiqueLimites.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { listeAsymptotes, listeComportements, phaseApres, phaseInitiale } from "../../../../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import type { EtatSessionLectureGraphiqueLimites, PhaseLectureGraphiqueLimites, ReponseNommerAsymptotes, ResultatExerciceLectureGraphiqueLimites } from "../../../../5e-4h/moteur5e/typesLectureGraphiqueLimites";
import { diagnostiquerCibleComportement, diagnostiquerNommerAsymptotes } from "../../../../5e-4h/moteur5e/verificationLectureGraphiqueLimites";

const POINTS_DE_BASE = 100;

function etatInitial(
  exercice: ExerciceLectureGraphiqueLimites,
): Pick<EtatSessionLectureGraphiqueLimites, "exerciceCourant" | "phase" | "etapeCourante" | "scoresPartiels" | "revelesPartiels" | "niveauAide"> {
  return { exerciceCourant: exercice, phase: phaseInitiale(exercice), etapeCourante: demarrerEtapeTentatives(), scoresPartiels: {}, revelesPartiels: {}, niveauAide: 0 };
}

/** Deux niveaux d'aide par écran (lots B–D). */
export const NIVEAU_AIDE_MAX_LECTURE_GRAPHIQUE = 2;

export function activerAideLectureGraphique(etat: EtatSessionLectureGraphiqueLimites): EtatSessionLectureGraphiqueLimites {
  if (etat.terminee || etat.niveauAide >= NIVEAU_AIDE_MAX_LECTURE_GRAPHIQUE) return etat;
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

export function demarrerSessionLectureGraphiqueLimites(reglages: ReglagesSession5e, generateur: () => ExerciceLectureGraphiqueLimites): EtatSessionLectureGraphiqueLimites {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionLectureGraphiqueLimites): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

function cloturerExerciceOuSuivant(etat: EtatSessionLectureGraphiqueLimites, resultat: ResultatExerciceLectureGraphiqueLimites, revele: boolean): EtatSessionLectureGraphiqueLimites {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

/** `tentativesMaxForce` : 1 pour un verdict fermé faux (« aucune asymptote ») — l'écran se clôt et
 * révèle la réponse, il ne se gagne jamais par élimination. */
function soumettreEcran<T>(
  etat: EtatSessionLectureGraphiqueLimites,
  phaseAttendue: PhaseLectureGraphiqueLimites,
  reponse: T,
  verifier: (r: T) => boolean,
  tentativesMaxForce?: number,
): EtatSessionLectureGraphiqueLimites {
  if (etat.terminee || etat.phase !== phaseAttendue) throw new Error(`soumettreEcran : la session n'est pas à l'étape ${phaseAttendue}`);

  const etapeCourante = soumettreEtapeTentatives<T>(etat.etapeCourante, reponse, {
    ...reglagesEtape(etat),
    ...(tentativesMaxForce !== undefined ? { tentativesMax: tentativesMaxForce } : {}),
    verifier,
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels = { ...etat.scoresPartiels, [phaseAttendue]: score };
  const revelesPartiels = { ...etat.revelesPartiels, [phaseAttendue]: revele };
  const phaseSuivante = phaseApres(etat.exerciceCourant, phaseAttendue);

  if (phaseSuivante === "termine") {
    return cloturerExerciceOuSuivant(etat, { exercice: etat.exerciceCourant, scores: scoresPartiels, revelesPartiels }, revele);
  }
  return { ...etat, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, scoresPartiels, revelesPartiels, derniereEtapeRevelee: revele };
}

/** Écran "completerLimites" — un texte par slot de `listeComportements`, dans le MÊME ordre,
 * TOUS corrects requis (même convention que les écrans multi-champs des autres générateurs). */
export function soumettreReponseCompleterLimites(etat: EtatSessionLectureGraphiqueLimites, textes: string[]): EtatSessionLectureGraphiqueLimites {
  const slots = listeComportements(etat.exerciceCourant);
  // Règle commune (lots B–D) : une saisie illisible est refusée ici, aucune tentative consommée.
  if (textes.some((v, i) => slots[i] && diagnostiquerCibleComportement(v, slots[i].cible) === "parse_error")) return etat;
  return soumettreEcran(etat, "completerLimites", textes, (t) => t.length === slots.length && t.every((v, i) => diagnostiquerCibleComportement(v, slots[i].cible) === "correct"));
}

/** Écran "nommerAsymptotes" — lignes « type + équation » dans n'importe quel ordre, ou « aucune
 * asymptote » (décision G) : juste ssi l'ensemble des asymptotes nommées est exactement celui du
 * graphique. Verdict « aucune / au moins une » faux ⟹ écran clos d'emblée. */
export function soumettreReponseNommerAsymptotes(etat: EtatSessionLectureGraphiqueLimites, reponse: ReponseNommerAsymptotes): EtatSessionLectureGraphiqueLimites {
  const slots = listeAsymptotes(etat.exerciceCourant);
  const diagnostic = diagnostiquerNommerAsymptotes(reponse, slots);
  if (diagnostic.illisible) return etat;
  return soumettreEcran(etat, "nommerAsymptotes", reponse, () => diagnostic.correct, diagnostic.verdictAucuneFaux ? 1 : undefined);
}
