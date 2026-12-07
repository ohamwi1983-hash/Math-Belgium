// Copie 5e (6h) de `5e-4h/moteur5e/sessionEtudeLocale.ts` (56gen87 ← 5gen29, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen29 ("Étude locale (extremums et points critiques)").
 * N'importe jamais rien de `src/generateurs5e/`.
 *
 * Séquence FIXE dès le tirage (`ordreEcransEtudeLocale`, dépend uniquement de `exercice.type`/
 * `exercice.niveau`/du nombre de vrais extremums-PI déjà classifiés) — aucune branche réactive
 * dépendant d'une réponse élève, même patron que `sessionTangentes.ts` (5gen28).
 */
import type { ExerciceEtudeLocale } from "../../../../5e-4h/core5e/etudeLocale.types";
import type { EnsembleReelGuide } from "../../../../5e-4h/core5e/domaineDefinition.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { ecranApres, ecranInitial } from "../../../../5e-4h/moteur5e/typesEtudeLocale";
import type { EcranEtudeLocale, EtatSessionEtudeLocale, ResultatExerciceEtudeLocale } from "../../../../5e-4h/moteur5e/typesEtudeLocale";
import type { ReponseTableauEtudeLocale } from "../../../../5e-4h/moteur5e/verificationEtudeLocale";
import {
  domaineAttendu,
  tableauFPrimeAttendu,
  tableauFSecondeAttendu,
  ciblesRacinesFPrime,
  ciblesRacinesFSeconde,
  ciblesValeursExtremums,
  ciblesValeursInflexions,
  verifierEnsembleNumeriqueExact,
  verifierEnsembleReelGuide,
  verifierTableauEtudeLocale, diagnostiquerDeriveeEtudeLocale, refusDeriveeEtudeLocale, refusValeursEtudeLocale } from "../../../../5e-4h/moteur5e/verificationEtudeLocale";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_ETUDE_LOCALE = 2;

export function niveauAideMaxEtudeLocale(): number {
  return NIVEAU_AIDE_MAX_ETUDE_LOCALE;
}

function etatInitial(
  exercice: ExerciceEtudeLocale,
): Pick<EtatSessionEtudeLocale, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return {
    exerciceCourant: exercice,
    phase: ecranInitial(exercice),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
  };
}

export function demarrerSessionEtudeLocale(reglages: ReglagesSession5e, generateur: () => ExerciceEtudeLocale): EtatSessionEtudeLocale {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

/** Une seule tentative sur les tableaux de signes : choix fermés, sinon gagnés par élimination
 * (audit 5e ch. 5, décision D). Les champs libres gardent `reglages.tentativesMax`. */
export function tentativesMaxEcranEtudeLocale(etat: EtatSessionEtudeLocale): number {
  return etat.phase === "tableauFPrime" || etat.phase === "tableauFSeconde" ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionEtudeLocale): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxEcranEtudeLocale(etat) };
}

export function activerAideSuivante(etat: EtatSessionEtudeLocale): EtatSessionEtudeLocale {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_ETUDE_LOCALE) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionEtudeLocale, resultat: ResultatExerciceEtudeLocale, revele: boolean): EtatSessionEtudeLocale {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function soumettreEcran<T>(etat: EtatSessionEtudeLocale, ecranAttendu: EcranEtudeLocale, reponse: T, verifier: (r: T) => boolean): EtatSessionEtudeLocale {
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
    return cloturerExerciceOuSuivant(etat, { exercice: etat.exerciceCourant, scores: scoresPartiels, revelesPartiels }, revele);
  }
  return {
    ...etat,
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    phase: ecranSuivant,
    scoresPartiels,
    revelesPartiels,
    derniereEtapeRevelee: revele,
  };
}

// ============================================================================
// Écran "domaine" (toute fonction rationnelle, avec ou sans CE — audit 5e ch. 5).
// ============================================================================

export function soumettreReponseDomaine(etat: EtatSessionEtudeLocale, reponse: EnsembleReelGuide): EtatSessionEtudeLocale {
  const exercice = etat.exerciceCourant;
  if (exercice.type === "polynomiale") throw new Error("soumettreReponseDomaine : exercice polynomial (domaine = ℝ, écran absent)");
  return soumettreEcran(etat, "domaine", reponse, (r) => verifierEnsembleReelGuide(r, domaineAttendu(exercice)));
}

// ============================================================================
// Écrans "resoudreFPrime"/"resoudreFSeconde" — ensemble de racines, ordre indifférent.
// ============================================================================

/** Lot C — écrans « deriverFPrime » / « deriverFSeconde » (option à calculer). */
export function soumettreReponseDeriver(etat: EtatSessionEtudeLocale, texte: string): EtatSessionEtudeLocale {
  if (refusDeriveeEtudeLocale(texte)) return etat;
  const ordre = etat.phase === "deriverFSeconde" ? 2 : 1;
  return soumettreEcran(etat, etat.phase, texte, (t) => diagnostiquerDeriveeEtudeLocale(t, etat.exerciceCourant, ordre) === "correct");
}

export function soumettreReponseResoudreFPrime(etat: EtatSessionEtudeLocale, reponses: string[]): EtatSessionEtudeLocale {
  // Lot B : saisie illisible ou arrondie — état inchangé, aucune tentative consommée.
  if (reponses.length > 0 && refusValeursEtudeLocale(reponses, ciblesRacinesFPrime(etat.exerciceCourant))) return etat;
  return soumettreEcran(etat, "resoudreFPrime", reponses, (r) => verifierEnsembleNumeriqueExact(r, ciblesRacinesFPrime(etat.exerciceCourant)));
}

export function soumettreReponseResoudreFSeconde(etat: EtatSessionEtudeLocale, reponses: string[]): EtatSessionEtudeLocale {
  const exercice = etat.exerciceCourant;
  if (exercice.niveau !== "avance") throw new Error('soumettreReponseResoudreFSeconde : exercice hors niveau "avance"');
  if (reponses.length > 0 && refusValeursEtudeLocale(reponses, ciblesRacinesFSeconde(exercice))) return etat;
  return soumettreEcran(etat, "resoudreFSeconde", reponses, (r) => verifierEnsembleNumeriqueExact(r, ciblesRacinesFSeconde(exercice)));
}

// ============================================================================
// Écrans "tableauFPrime"/"tableauFSeconde" — grille étendue, notation combinée en un seul essai.
// ============================================================================

export function soumettreReponseTableauFPrime(etat: EtatSessionEtudeLocale, reponse: ReponseTableauEtudeLocale): EtatSessionEtudeLocale {
  return soumettreEcran(etat, "tableauFPrime", reponse, (r) => verifierTableauEtudeLocale(r, tableauFPrimeAttendu(etat.exerciceCourant)));
}

export function soumettreReponseTableauFSeconde(etat: EtatSessionEtudeLocale, reponse: ReponseTableauEtudeLocale): EtatSessionEtudeLocale {
  const exercice = etat.exerciceCourant;
  if (exercice.niveau !== "avance") throw new Error('soumettreReponseTableauFSeconde : exercice hors niveau "avance"');
  return soumettreEcran(etat, "tableauFSeconde", reponse, (r) => verifierTableauEtudeLocale(r, tableauFSecondeAttendu(exercice)));
}

// ============================================================================
// Écrans "extremums"/"inflexions" — valeur de f aux points RÉELLEMENT classés (jamais atteints si
// leur nombre est 0, voir `ordreEcransEtudeLocale`).
// ============================================================================

export function soumettreReponseExtremums(etat: EtatSessionEtudeLocale, reponses: string[]): EtatSessionEtudeLocale {
  if (refusValeursEtudeLocale(reponses, ciblesValeursExtremums(etat.exerciceCourant))) return etat;
  return soumettreEcran(etat, "extremums", reponses, (r) => verifierEnsembleNumeriqueExact(r, ciblesValeursExtremums(etat.exerciceCourant)));
}

export function soumettreReponseInflexions(etat: EtatSessionEtudeLocale, reponses: string[]): EtatSessionEtudeLocale {
  if (refusValeursEtudeLocale(reponses, ciblesValeursInflexions(etat.exerciceCourant))) return etat;
  return soumettreEcran(etat, "inflexions", reponses, (r) => verifierEnsembleNumeriqueExact(r, ciblesValeursInflexions(etat.exerciceCourant)));
}
