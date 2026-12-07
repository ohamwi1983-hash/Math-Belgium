// Copie 5e (6h) de `5e-4h/moteur5e/sessionContexteEconomique.ts` (56gen98 ← 5gen33, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen33 ("Contexte économique"). N'importe jamais rien de
 * `src/generateurs5e/`.
 *
 * Séquence FIXE dès le tirage (`ordreEcransContexteEconomique`, dépend UNIQUEMENT de
 * `exercice.famille`) — aucune branche réactive dépendant d'une réponse élève, même patron que
 * `sessionEtudeLocale.ts` (5gen29).
 */
import type { ExerciceContexteEconomique } from "../../../../5e-4h/core5e/contexteEconomique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { ecranApres, ecranInitial, indexIteration } from "./typesContexteEconomique";
import type { EcranContexteEconomique, EtatSessionContexteEconomique, ResultatExerciceContexteEconomique } from "./typesContexteEconomique";
import type { ReponseEgaliteMarginales, ReponseIterationDichotomie, ReponseTableauSigneBenefice } from "./verificationContexteEconomique";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import {
  diagnostiquerBeneficeDerivee,
  diagnostiquerBeneficeFormule,
  diagnostiquerBeneficeMaximum,
  diagnostiquerCoutMarginalB,
  diagnostiquerCoutMarginalDiscret,
  diagnostiquerDeriveeSymboliqueA,
  diagnostiquerDeriveeValeur,
  diagnostiquerEcartAbsolu,
  diagnostiquerEcartPourcent,
  diagnostiquerEquationReduite,
  diagnostiquerRacineApprochee,
  diagnostiquerRecetteMarginale,
  diagnostiquerRecetteTotale,
  diagnostiquerMinimumQ,
  diagnostiquerMinimumValeur,
  diagnostiquerRacineMarginale,
  diagnostiquerRacineRetenue,
  diagnostiquerMilieuIteration,
  diagnostiquerBPrimePointTest,
  valeursBPrimePointsTest,
  choixIterationErrone,
  verifierEgaliteMarginales,
  verifierIterationDichotomie,
  verifierMinimum,
  verifierTableauSigneBenefice,
} from "./verificationContexteEconomique";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_CONTEXTE_ECONOMIQUE = 2;

export function niveauAideMaxContexteEconomique(): number {
  return NIVEAU_AIDE_MAX_CONTEXTE_ECONOMIQUE;
}

function etatInitial(
  exercice: ExerciceContexteEconomique,
): Pick<EtatSessionContexteEconomique, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return { exerciceCourant: exercice, phase: ecranInitial(exercice), etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, scoresPartiels: {}, revelesPartiels: {} };
}

export function demarrerSessionContexteEconomique(reglages: ReglagesSession5e, generateur: () => ExerciceContexteEconomique): EtatSessionContexteEconomique {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionContexteEconomique): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionContexteEconomique): EtatSessionContexteEconomique {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_CONTEXTE_ECONOMIQUE) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionContexteEconomique, resultat: ResultatExerciceContexteEconomique, revele: boolean): EtatSessionContexteEconomique {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

/** `choixFermeErrone` : un choix fermé (boutons) faux clôt l'écran tout de suite — un seul essai sur
 * un choix qui se gagnerait par élimination (audit 5e ch. 5, point 11). */
function soumettreEcran<T>(etat: EtatSessionContexteEconomique, ecranAttendu: EcranContexteEconomique, reponse: T, verifier: (r: T) => boolean, choixFermeErrone = false, statuts: StatutVerification[] = []): EtatSessionContexteEconomique {
  if (etat.terminee || etat.phase !== ecranAttendu) throw new Error(`soumettreEcran : la session n'est pas à l'écran "${ecranAttendu}"`);
  // Lot B : une saisie illisible est refusée sans tentative (état inchangé).
  if (statuts.includes("parse_error")) return etat;

  const reglages = reglagesEtape(etat);
  const etapeCourante = soumettreEtapeTentatives<T>(etat.etapeCourante, reponse, {
    ...reglages,
    tentativesMax: choixFermeErrone ? 1 : reglages.tentativesMax,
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
  return { ...etat, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: ecranSuivant, scoresPartiels, revelesPartiels, derniereEtapeRevelee: revele };
}

// ============================================================================
// Famille A.
// ============================================================================

function exerciceA(etat: EtatSessionContexteEconomique) {
  const ex = etat.exerciceCourant;
  if (ex.famille !== "A") throw new Error('cet écran exige un exercice de famille "A"');
  return ex;
}

export function soumettreReponseCoutMarginalDiscret(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "coutMarginalDiscret", texte, (t) => diagnostiquerCoutMarginalDiscret(t, exerciceA(etat)) === "correct", false, [diagnostiquerCoutMarginalDiscret(texte, exerciceA(etat))]);
}

export function soumettreReponseDeriveeSymbolique(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "deriveeSymbolique", texte, (t) => diagnostiquerDeriveeSymboliqueA(t, exerciceA(etat)) === "correct", false, [diagnostiquerDeriveeSymboliqueA(texte, exerciceA(etat))]);
}

export function soumettreReponseDeriveeValeur(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "deriveeValeur", texte, (t) => diagnostiquerDeriveeValeur(t, exerciceA(etat)) === "correct", false, [diagnostiquerDeriveeValeur(texte, exerciceA(etat))]);
}

export function soumettreReponseComparaisonEcart(etat: EtatSessionContexteEconomique, reponse: { ecartAbsolu: string; ecartPourcent: string }): EtatSessionContexteEconomique {
  return soumettreEcran(
    etat,
    "comparaisonEcart",
    reponse,
    (r) => diagnostiquerEcartAbsolu(r.ecartAbsolu, exerciceA(etat)) === "correct" && diagnostiquerEcartPourcent(r.ecartPourcent, exerciceA(etat)) === "correct",
    false,
    [diagnostiquerEcartAbsolu(reponse.ecartAbsolu, exerciceA(etat)), diagnostiquerEcartPourcent(reponse.ecartPourcent, exerciceA(etat))],
  );
}

/** Écran "extremum" (identifiant conservé) : coût moyen minimal (degré 2) ou coût marginal minimal
 * (degré 3). */
export function soumettreReponseMinimum(etat: EtatSessionContexteEconomique, reponse: { q: string; valeur: string }): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "extremum", reponse, (r) => verifierMinimum(r, exerciceA(etat)), false, [diagnostiquerMinimumQ(reponse.q, exerciceA(etat)), diagnostiquerMinimumValeur(reponse.valeur, exerciceA(etat))]);
}

// ============================================================================
// Famille B.
// ============================================================================

function exerciceB(etat: EtatSessionContexteEconomique) {
  const ex = etat.exerciceCourant;
  if (ex.famille !== "B") throw new Error('cet écran exige un exercice de famille "B"');
  return ex;
}

export function soumettreReponseRecetteTotale(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "recetteTotale", texte, (t) => diagnostiquerRecetteTotale(t, exerciceB(etat)) === "correct", false, [diagnostiquerRecetteTotale(texte, exerciceB(etat))]);
}

export function soumettreReponseMarginales(etat: EtatSessionContexteEconomique, reponse: { coutMarginal: string; recetteMarginale: string }): EtatSessionContexteEconomique {
  return soumettreEcran(
    etat,
    "marginales",
    reponse,
    (r) => diagnostiquerCoutMarginalB(r.coutMarginal, exerciceB(etat)) === "correct" && diagnostiquerRecetteMarginale(r.recetteMarginale, exerciceB(etat)) === "correct",
    false,
    [diagnostiquerCoutMarginalB(reponse.coutMarginal, exerciceB(etat)), diagnostiquerRecetteMarginale(reponse.recetteMarginale, exerciceB(etat))],
  );
}

export function soumettreReponseEgaliteMarginales(etat: EtatSessionContexteEconomique, reponse: ReponseEgaliteMarginales): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "resoudreEgaliteMarginales", reponse, (r) => verifierEgaliteMarginales(r, exerciceB(etat)), false, [...reponse.racines.map((t) => diagnostiquerRacineMarginale(t, exerciceB(etat))), diagnostiquerRacineRetenue(reponse.retenue, exerciceB(etat))]);
}

export function soumettreReponseBeneficeFormule(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "beneficeFormule", texte, (t) => diagnostiquerBeneficeFormule(t, exerciceB(etat)) === "correct", false, [diagnostiquerBeneficeFormule(texte, exerciceB(etat))]);
}

export function soumettreReponseBeneficeDerivee(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "beneficeDerivee", texte, (t) => diagnostiquerBeneficeDerivee(t, exerciceB(etat)) === "correct", false, [diagnostiquerBeneficeDerivee(texte, exerciceB(etat))]);
}

export function soumettreReponseTableauSigneBenefice(etat: EtatSessionContexteEconomique, reponse: ReponseTableauSigneBenefice): EtatSessionContexteEconomique {
  const v = valeursBPrimePointsTest(exerciceB(etat));
  return soumettreEcran(etat, "tableauSigneBenefice", reponse, (r) => verifierTableauSigneBenefice(r, exerciceB(etat)), false, [diagnostiquerBPrimePointTest(reponse.avant, v.avant), diagnostiquerBPrimePointTest(reponse.apres, v.apres)]);
}

export function soumettreReponseBeneficeMaximum(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "beneficeMaximum", texte, (t) => diagnostiquerBeneficeMaximum(t, exerciceB(etat)) === "correct", false, [diagnostiquerBeneficeMaximum(texte, exerciceB(etat))]);
}

// ============================================================================
// Bonus.
// ============================================================================

function exerciceBonus(etat: EtatSessionContexteEconomique) {
  const ex = etat.exerciceCourant;
  if (ex.famille !== "bonus") throw new Error('cet écran exige un exercice de famille "bonus"');
  return ex;
}

export function soumettreReponsePoserEquationReduite(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "poserEquationReduite", texte, (t) => diagnostiquerEquationReduite(t, exerciceBonus(etat)) === "correct", false, [diagnostiquerEquationReduite(texte, exerciceBonus(etat))]);
}

export function soumettreReponseIteration(etat: EtatSessionContexteEconomique, reponse: ReponseIterationDichotomie): EtatSessionContexteEconomique {
  const ecran = etat.phase;
  const index = indexIteration(ecran);
  return soumettreEcran(etat, ecran, reponse, (r) => verifierIterationDichotomie(r, exerciceBonus(etat), index), choixIterationErrone(reponse, exerciceBonus(etat), index), [diagnostiquerMilieuIteration(reponse.milieu, exerciceBonus(etat).iterations[index].milieu)]);
}

export function soumettreReponseRacineApprochee(etat: EtatSessionContexteEconomique, texte: string): EtatSessionContexteEconomique {
  return soumettreEcran(etat, "racineApprochee", texte, (t) => diagnostiquerRacineApprochee(t, exerciceBonus(etat)) === "correct", false, [diagnostiquerRacineApprochee(texte, exerciceBonus(etat))]);
}
