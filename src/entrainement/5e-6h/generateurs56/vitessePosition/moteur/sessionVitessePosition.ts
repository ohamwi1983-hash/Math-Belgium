// Copie 5e (6h) de `5e-4h/moteur5e/sessionVitessePosition.ts` (56gen100 ← 5gen35, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen35 ("Vitesse et position"). N'importe jamais rien de
 * `src/generateurs5e/`.
 *
 * Séquence FIXE dès le tirage (`ordreEcransVitessePosition`, dépend uniquement de
 * `exercice.variante`) — chaque `soumettreReponseXxx` avance simplement à l'écran suivant de la
 * séquence, même patron que `sessionTangentes.ts` (5gen28).
 */
import type { ExerciceVitessePosition } from "../../../../5e-4h/core5e/vitessePosition.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { ecranApres, ecranInitial } from "./typesVitessePosition";
import type { EcranVitessePosition, EtatSessionVitessePosition, ResultatExerciceVitessePosition } from "./typesVitessePosition";
import {
  diagnostiquerAcceleration,
  diagnostiquerConversionKmh,
  diagnostiquerDeriveeVitesse,
  diagnostiquerNombreAuDixieme,
  diagnostiquerRacineChamp,
  diagnostiquerSegmentConstant,
  diagnostiquerTempsTotal,
  diagnostiquerVitessePointe,
  verifierEcranResoudre,
  verifierJustificationRejet,
} from "./verificationVitessePosition";
import type { ReponseResoudre } from "./verificationVitessePosition";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_VITESSE_POSITION = 2;

export function niveauAideMaxVitessePosition(): number {
  return NIVEAU_AIDE_MAX_VITESSE_POSITION;
}

function etatInitial(
  exercice: ExerciceVitessePosition,
): Pick<EtatSessionVitessePosition, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return { exerciceCourant: exercice, phase: ecranInitial(exercice), etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, scoresPartiels: {}, revelesPartiels: {} };
}

export function demarrerSessionVitessePosition(reglages: ReglagesSession5e, generateur: () => ExerciceVitessePosition): EtatSessionVitessePosition {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

/** Une seule tentative sur le QCM « rejet » (choix fermé, décision D de l'audit). */
export function tentativesMaxEcranVitessePosition(etat: EtatSessionVitessePosition): number {
  return etat.phase === "rejet" ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionVitessePosition): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxEcranVitessePosition(etat) };
}

export function activerAideSuivante(etat: EtatSessionVitessePosition): EtatSessionVitessePosition {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_VITESSE_POSITION) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionVitessePosition, resultat: ResultatExerciceVitessePosition, revele: boolean): EtatSessionVitessePosition {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function soumettreEcran<T>(etat: EtatSessionVitessePosition, ecranAttendu: EcranVitessePosition, reponse: T, verifier: (r: T) => boolean): EtatSessionVitessePosition {
  if (etat.terminee || etat.phase !== ecranAttendu) throw new Error(`soumettreEcran : la session n'est pas à l'écran "${ecranAttendu}"`);

  const etapeCourante = soumettreEtapeTentatives<T>(etat.etapeCourante, reponse, {
    ...reglagesEtape(etat),
    verifier,
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels = { ...etat.scoresPartiels, [etat.phase]: score };
  const revelesPartiels = { ...etat.revelesPartiels, [etat.phase]: revele };
  const ecranSuivant = ecranApres(etat.exerciceCourant, etat.phase);

  if (ecranSuivant === "termine") {
    return cloturerExerciceOuSuivant(etat, { exercice: etat.exerciceCourant, scores: scoresPartiels }, revele);
  }
  return { ...etat, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: ecranSuivant, scoresPartiels, revelesPartiels, derniereEtapeRevelee: revele };
}

// ============================================================================
// Écrans communs A/B — "derivee" (v(t)=s'(t), symbolique), "acceleration" (a(t)=v'(t)),
// "resoudre" (2 racines), "rejet" (QCM, une tentative), "vitessePointe" (v(tCible), numérique).
// ============================================================================

/** Lot B : saisie illisible refusée SANS tentative (état inchangé) — même lecture que l'écran. */
export function saisieIllisibleVitessePosition(exercice: ExerciceVitessePosition, ecran: EcranVitessePosition, valeurs: string[]): boolean {
  if (ecran === "derivee") return diagnostiquerDeriveeVitesse(valeurs[0] ?? "", exercice) === "parse_error";
  if (ecran === "acceleration") return diagnostiquerAcceleration(valeurs[0] ?? "", exercice) === "parse_error";
  if (ecran === "resoudre") return valeurs.some((v) => diagnostiquerRacineChamp(v, exercice) === "parse_error");
  return valeurs.some((v) => diagnostiquerNombreAuDixieme(v, 0) === "parse_error");
}

export function soumettreReponseDerivee(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "derivee", [texte])) return etat;
  return soumettreEcran(etat, "derivee", texte, (t) => diagnostiquerDeriveeVitesse(t, exercice) === "correct");
}

export function soumettreReponseAcceleration(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "acceleration", [texte])) return etat;
  return soumettreEcran(etat, "acceleration", texte, (t) => diagnostiquerAcceleration(t, exercice) === "correct");
}

export function soumettreReponseResoudre(etat: EtatSessionVitessePosition, reponse: ReponseResoudre): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "resoudre", [...reponse.racines])) return etat;
  return soumettreEcran(etat, "resoudre", reponse, (r) => verifierEcranResoudre(r, exercice));
}

export function soumettreReponseRejet(etat: EtatSessionVitessePosition, indexChoisi: number): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  return soumettreEcran(etat, "rejet", indexChoisi, (i) => verifierJustificationRejet(i, exercice));
}

export function soumettreReponseVitessePointe(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "vitessePointe", [texte])) return etat;
  return soumettreEcran(etat, "vitessePointe", texte, (t) => diagnostiquerVitessePointe(t, exercice) === "correct");
}

// ============================================================================
// Variante A uniquement — "conversion" (m/s → km/h).
// ============================================================================

export function soumettreReponseConversion(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "conversion", [texte])) return etat;
  if (exercice.variante !== "A") throw new Error('soumettreReponseConversion : exercice hors variante "A"');
  return soumettreEcran(etat, "conversion", texte, (t) => diagnostiquerConversionKmh(t, exercice) === "correct");
}

// ============================================================================
// Variante B uniquement — "segmentConstant" (t2=D2/v(tCible)), "tempsTotal" (tCible+t2).
// ============================================================================

export function soumettreReponseSegmentConstant(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "segmentConstant", [texte])) return etat;
  if (exercice.variante !== "B") throw new Error('soumettreReponseSegmentConstant : exercice hors variante "B"');
  return soumettreEcran(etat, "segmentConstant", texte, (t) => diagnostiquerSegmentConstant(t, exercice) === "correct");
}

export function soumettreReponseTempsTotal(etat: EtatSessionVitessePosition, texte: string): EtatSessionVitessePosition {
  const exercice = etat.exerciceCourant;
  if (saisieIllisibleVitessePosition(exercice, "tempsTotal", [texte])) return etat;
  if (exercice.variante !== "B") throw new Error('soumettreReponseTempsTotal : exercice hors variante "B"');
  return soumettreEcran(etat, "tempsTotal", texte, (t) => diagnostiquerTempsTotal(t, exercice) === "correct");
}
