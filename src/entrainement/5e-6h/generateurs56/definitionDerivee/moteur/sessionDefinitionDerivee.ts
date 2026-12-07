// Copie 5e (6h) de `5e-4h/moteur5e/sessionDefinitionDerivee.ts` (56gen82 ← 5gen26, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen26 ("Calculer f'(a) par la définition"). N'importe
 * jamais rien de `src/generateurs5e/`.
 */
import type { ExerciceDefinitionDerivee } from "../../../../5e-4h/core5e/definitionDerivee.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "./typesDefinitionDerivee";
import type { EcranDefinitionDerivee, EtatSessionDefinitionDerivee, ResultatExerciceDefinitionDerivee } from "./typesDefinitionDerivee";
import {
  controlerFormeDeveloppement,
  controlerFormeQuotient,
  diagnostiquerDeveloppementH,
  diagnostiquerLimiteDerivee,
  diagnostiquerQuotientH,
  diagnostiquerValeurFA,
  refusSaisieDefinitionDerivee,
} from "./verificationDefinitionDerivee";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_DEFINITION_DERIVEE = 2;

export function niveauAideMaxDefinitionDerivee(): number {
  return NIVEAU_AIDE_MAX_DEFINITION_DERIVEE;
}

function etatInitial(
  exercice: ExerciceDefinitionDerivee,
): Pick<EtatSessionDefinitionDerivee, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return { exerciceCourant: exercice, phase: phaseInitiale(), etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, scoresPartiels: {}, revelesPartiels: {} };
}

export function demarrerSessionDefinitionDerivee(reglages: ReglagesSession5e, generateur: () => ExerciceDefinitionDerivee): EtatSessionDefinitionDerivee {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionDefinitionDerivee): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionDefinitionDerivee): EtatSessionDefinitionDerivee {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_DEFINITION_DERIVEE) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionDefinitionDerivee, resultat: ResultatExerciceDefinitionDerivee, revele: boolean): EtatSessionDefinitionDerivee {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function soumettreEcran<T>(etat: EtatSessionDefinitionDerivee, ecranAttendu: EcranDefinitionDerivee, reponse: T, verifier: (r: T) => boolean): EtatSessionDefinitionDerivee {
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
  const phaseSuivante = phaseApres(etat.phase, etat.exerciceCourant);

  if (phaseSuivante === "termine") {
    return cloturerExerciceOuSuivant(etat, { exercice: etat.exerciceCourant, scores: scoresPartiels, revelesPartiels }, revele);
  }
  return { ...etat, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, scoresPartiels, revelesPartiels, derniereEtapeRevelee: revele };
}

// ============================================================================
// Écran "developper" — 2 champs (f(a) + f(a+h)), UNE seule tentative combinée (1 bouton Valider).
// ============================================================================

export interface ReponseDevelopper {
  fA: string;
  fAH: string;
}

export function soumettreReponseDevelopper(etat: EtatSessionDefinitionDerivee, reponse: ReponseDevelopper): EtatSessionDefinitionDerivee {
  // Lot B : saisie illisible, approchée ou de forme à reprendre — état inchangé, aucune tentative.
  if (refusSaisieDefinitionDerivee(etat.exerciceCourant, "developper", [reponse.fA, reponse.fAH])) return etat;
  const exercice = etat.exerciceCourant;
  const a = exercice.a;
  return soumettreEcran(
    etat,
    "developper",
    reponse,
    (r) =>
      diagnostiquerValeurFA(r.fA, exercice, a) === "correct" &&
      diagnostiquerDeveloppementH(r.fAH, exercice, a) === "correct" &&
      controlerFormeDeveloppement(r.fAH, exercice) === null,
  );
}

// ============================================================================
// Écran "quotient" — 1 champ (quotient simplifié).
// ============================================================================

export function soumettreReponseQuotient(etat: EtatSessionDefinitionDerivee, texte: string): EtatSessionDefinitionDerivee {
  if (refusSaisieDefinitionDerivee(etat.exerciceCourant, "quotient", [texte])) return etat;
  const exercice = etat.exerciceCourant;
  const a = exercice.a;
  return soumettreEcran(etat, "quotient", texte, (t) => diagnostiquerQuotientH(t, exercice, a) === "correct" && controlerFormeQuotient(t) === null);
}

// ============================================================================
// Écran "limite" — 1 champ (f'(a), nombre exact).
// ============================================================================

export function soumettreReponseLimite(etat: EtatSessionDefinitionDerivee, texte: string): EtatSessionDefinitionDerivee {
  if (refusSaisieDefinitionDerivee(etat.exerciceCourant, "limite", [texte])) return etat;
  const exercice = etat.exerciceCourant;
  const a = exercice.a;
  return soumettreEcran(etat, "limite", texte, (t) => diagnostiquerLimiteDerivee(t, exercice, a) === "correct");
}
