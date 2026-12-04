// Copie 5e (6h) de `5e-4h/moteur5e/sessionAsymptoteOblique.ts` (56gen60 ← 5gen21, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen21 ("Asymptote oblique"). N'importe jamais rien de
 * `src/generateurs5e/`.
 */
import type { ExerciceAsymptoteOblique } from "../../../../5e-4h/core5e/asymptoteOblique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "./typesAsymptoteOblique";
import type { EtatSessionAsymptoteOblique, PhaseAsymptoteOblique, ResultatExerciceAsymptoteOblique } from "./typesAsymptoteOblique";
import { diagnostiquerFormeDeveloppee, diagnostiquerQuotient } from "../../../../5e-4h/moteur5e/verificationAsymptoteOblique";
import { estFormeQuotientPlusReste, retirerMembreGauche } from "../../../../5e-4h/moteur5e/formeSaisieLimites";
import { diagnostiquerValeurExacte, expressionIllisible, nombreExactRefuse } from "../../../../5e-4h/moteur5e/saisieLimites";

/**
 * Règles communes (5e ch. 4, lots B–D) : une saisie illisible, une valeur approchée d'un nombre
 * exact ou une forme à reprendre (f(x) recopiée) est refusée ICI — l'état revient inchangé, aucune
 * tentative consommée. Les coefficients et le reste sont des entiers : comparés EXACTEMENT.
 */
const resteSaisi = (r: string) => r.replace(/^\s*R\s*\(\s*x\s*\)\s*=\s*/, "");

export function saisieDivisionRefusee(e: ExerciceAsymptoteOblique, r: ReponseDiviserEuclidienne): boolean {
  return expressionIllisible(retirerMembreGauche(r.quotient)) || nombreExactRefuse(resteSaisi(r.reste), e.c);
}

export function formeDeveloppeeRefusee(e: ExerciceAsymptoteOblique, texte: string): boolean {
  const saisie = retirerMembreGauche(texte);
  if (expressionIllisible(saisie)) return true;
  return diagnostiquerFormeDeveloppee(saisie, e.a, e.b, e.c, e.coeffsD) === "correct" && !estFormeQuotientPlusReste(saisie, e.a, e.b);
}

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran), comme 5gen20. */
export const NIVEAU_AIDE_MAX_ASYMPTOTE_OBLIQUE = 2;

export function niveauAideMaxAsymptoteOblique(): number {
  return NIVEAU_AIDE_MAX_ASYMPTOTE_OBLIQUE;
}

function etatInitial(
  exercice: ExerciceAsymptoteOblique,
): Pick<EtatSessionAsymptoteOblique, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return { exerciceCourant: exercice, phase: phaseInitiale(exercice), etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, scoresPartiels: {}, revelesPartiels: {} };
}

export function demarrerSessionAsymptoteOblique(reglages: ReglagesSession5e, generateur: () => ExerciceAsymptoteOblique): EtatSessionAsymptoteOblique {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionAsymptoteOblique): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionAsymptoteOblique): EtatSessionAsymptoteOblique {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_ASYMPTOTE_OBLIQUE) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionAsymptoteOblique, resultat: ResultatExerciceAsymptoteOblique, revele: boolean): EtatSessionAsymptoteOblique {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    // Scores et révélations de la DERNIÈRE phase conservés dans l'état terminé (récapitulatif, fiche
    // de puce du dernier écran — audit 5c4a, 5gen21 point 4).
    return { ...etat, resultats, indexExercice, terminee: true, scoresPartiels: resultat.scores, revelesPartiels: resultat.revelesPartiels, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function soumettreEcran<T>(etat: EtatSessionAsymptoteOblique, phaseAttendue: PhaseAsymptoteOblique, reponse: T, verifier: (r: T) => boolean): EtatSessionAsymptoteOblique {
  if (etat.terminee || etat.phase !== phaseAttendue) throw new Error(`soumettreEcran : la session n'est pas à l'étape ${phaseAttendue}`);

  const etapeCourante = soumettreEtapeTentatives<T>(etat.etapeCourante, reponse, {
    ...reglagesEtape(etat),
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

// ============================================================================
// Écrans propres à "divisionEuclidienne".
// ============================================================================

export interface ReponseDiviserEuclidienne {
  quotient: string;
  reste: string;
}

export function soumettreReponseDiviserEuclidienne(etat: EtatSessionAsymptoteOblique, reponse: ReponseDiviserEuclidienne): EtatSessionAsymptoteOblique {
  const { a, b, c } = etat.exerciceCourant;
  if (saisieDivisionRefusee(etat.exerciceCourant, reponse)) return etat;
  return soumettreEcran(
    etat,
    "diviserEuclidienne",
    reponse,
    (r) => diagnostiquerQuotient(retirerMembreGauche(r.quotient), a, b) === "correct" && diagnostiquerValeurExacte(resteSaisi(r.reste), c) === "correct",
  );
}

export function soumettreReponseEcrireFormeDeveloppee(etat: EtatSessionAsymptoteOblique, texte: string): EtatSessionAsymptoteOblique {
  const { a, b, c, coeffsD } = etat.exerciceCourant;
  if (formeDeveloppeeRefusee(etat.exerciceCourant, texte)) return etat;
  // Forme « quotient + reste/D(x) » exigée : f(x) recopiée en une seule fraction est équivalente mais
  // ne montre pas le travail demandé (audit 5c4a, 5gen21 point 1 ; décision D).
  return soumettreEcran(etat, "ecrireFormeDeveloppee", texte, (t) => {
    const saisie = retirerMembreGauche(t);
    return diagnostiquerFormeDeveloppee(saisie, a, b, c, coeffsD) === "correct" && estFormeQuotientPlusReste(saisie, a, b);
  });
}

// ============================================================================
// Écrans propres à "viaLimites".
// ============================================================================

export function soumettreReponseCalculerCoefficientA(etat: EtatSessionAsymptoteOblique, texte: string): EtatSessionAsymptoteOblique {
  const { a } = etat.exerciceCourant;
  if (nombreExactRefuse(texte, a)) return etat;
  return soumettreEcran(etat, "calculerCoefficientA", texte, (t) => diagnostiquerValeurExacte(t, a) === "correct");
}

export function soumettreReponseCalculerCoefficientB(etat: EtatSessionAsymptoteOblique, texte: string): EtatSessionAsymptoteOblique {
  const { b } = etat.exerciceCourant;
  if (nombreExactRefuse(texte, b)) return etat;
  return soumettreEcran(etat, "calculerCoefficientB", texte, (t) => diagnostiquerValeurExacte(t, b) === "correct");
}

// ============================================================================
// Écran partagé par les 2 variantes.
// ============================================================================

export function soumettreReponseConclureEquationAsymptote(etat: EtatSessionAsymptoteOblique, texte: string): EtatSessionAsymptoteOblique {
  const { a, b } = etat.exerciceCourant;
  if (expressionIllisible(retirerMembreGauche(texte))) return etat;
  // « y = 2x − 3 » accepté : le champ affiche déjà « AO : y = » (décision E).
  return soumettreEcran(etat, "conclureEquationAsymptote", texte, (t) => diagnostiquerQuotient(retirerMembreGauche(t), a, b) === "correct");
}
