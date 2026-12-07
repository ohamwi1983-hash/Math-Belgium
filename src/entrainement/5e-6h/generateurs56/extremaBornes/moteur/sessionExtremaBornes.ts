// Copie 5e (6h) de `5e-4h/moteur5e/sessionExtremaBornes.ts` (56gen88 ← 5gen34, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen34 ("Extrema en contexte borné"). N'importe jamais
 * rien de `src/generateurs5e/`.
 *
 * Séquence FIXE (6 écrans, TOUJOURS présents, voir `typesExtremaBornes.ts`) — aucune branche
 * réactive dépendant d'une réponse élève, même patron que `sessionEtudeLocale.ts`/`sessionTangentes.ts`.
 */
import { MESSAGES_ILLISIBLE_DERIVEES, expressionLisibleDerivees, nombreIllisibleDerivees } from "../../../../5e-4h/moteur5e/saisieDerivees";
import type { ExerciceExtremaBornes } from "../../../../5e-4h/core5e/extremaBornes.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { ecranApresExtremaBornes, ecranInitialExtremaBornes } from "./typesExtremaBornes";
import type { EcranExtremaBornes, EtatSessionExtremaBornes, ResultatExerciceExtremaBornes } from "./typesExtremaBornes";
import type { ReponseComparaisonBorne, ReponseTableauFPrimeBorne } from "./verificationExtremaBornes";
import {
  diagnostiquerCalculerDeriveeBorne,
  valeursFAuxBornes,
  valeursFAuxExtremumsBorne,
  verifierComparaisonBorne,
  verifierEnsembleNumeriqueBorne,
  verifierTableauFPrimeBorne,
  tableauFPrimeBorneAttendu,
  verifierRacinesBorne,
} from "./verificationExtremaBornes";

const POINTS_DE_BASE = 100;

/** Convention STANDARD de la plateforme (2 niveaux d'aide sur tout écran). */
export const NIVEAU_AIDE_MAX_EXTREMA_BORNES = 2;

export function niveauAideMaxExtremaBornes(): number {
  return NIVEAU_AIDE_MAX_EXTREMA_BORNES;
}

function etatInitial(
  exercice: ExerciceExtremaBornes,
): Pick<EtatSessionExtremaBornes, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return {
    exerciceCourant: exercice,
    phase: ecranInitialExtremaBornes(),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
  };
}

export function demarrerSessionExtremaBornes(reglages: ReglagesSession5e, generateur: () => ExerciceExtremaBornes): EtatSessionExtremaBornes {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

/** Une seule tentative sur les choix fermés qui se gagnent par élimination (tableau de signes,
 * comparaison des candidats — décision D de l'audit) ; les champs libres gardent le réglage. */
export function tentativesMaxEcranExtremaBornes(etat: EtatSessionExtremaBornes): number {
  if (etat.phase === "tableauFPrime" || etat.phase === "comparaison") return 1;
  return etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionExtremaBornes): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxEcranExtremaBornes(etat) };
}

export function activerAideSuivanteExtremaBornes(etat: EtatSessionExtremaBornes): EtatSessionExtremaBornes {
  if (etat.terminee) throw new Error("activerAideSuivanteExtremaBornes : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX_EXTREMA_BORNES) throw new Error("activerAideSuivanteExtremaBornes : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionExtremaBornes, resultat: ResultatExerciceExtremaBornes, revele: boolean): EtatSessionExtremaBornes {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function soumettreEcran<T>(etat: EtatSessionExtremaBornes, ecranAttendu: EcranExtremaBornes, reponse: T, verifier: (r: T) => boolean): EtatSessionExtremaBornes {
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
  const ecranSuivant = ecranApresExtremaBornes(etat.phase);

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
// Écran "deriver" — champ symbolique f'(t).
// ============================================================================

/** Lot B : saisie refusée SANS tentative (illisible) — message, ou null. Partagé avec l'écran. */
export function refusSaisieExtremaBornes(ecran: EcranExtremaBornes, valeurs: string[]): string | null {
  if (ecran === "deriver") return expressionLisibleDerivees(valeurs[0] ?? "", "t") ? null : MESSAGES_ILLISIBLE_DERIVEES.expressionT;
  if (valeurs.some((v) => v.trim() !== "" && nombreIllisibleDerivees(v.replace(/^[^=]*=/, "")))) return MESSAGES_ILLISIBLE_DERIVEES.nombre;
  return null;
}

export function soumettreReponseDeriverBorne(etat: EtatSessionExtremaBornes, texte: string): EtatSessionExtremaBornes {
  if (refusSaisieExtremaBornes("deriver", [texte]) !== null) return etat;
  return soumettreEcran(etat, "deriver", texte, (t) => diagnostiquerCalculerDeriveeBorne(t, etat.exerciceCourant) === "correct");
}

// ============================================================================
// Écran "racines" — solutions de f'(t)=0, ensemble de valeurs (ordre indifférent).
// ============================================================================

export function soumettreReponseRacinesBorne(etat: EtatSessionExtremaBornes, reponses: string[]): EtatSessionExtremaBornes {
  if (refusSaisieExtremaBornes("racines", reponses) !== null) return etat;
  return soumettreEcran(etat, "racines", reponses, (r) => verifierRacinesBorne(r, etat.exerciceCourant));
}

// ============================================================================
// Écran "tableauFPrime" — tableau de signes étendu, notation combinée en un seul essai.
// ============================================================================

export function soumettreReponseTableauFPrimeBorne(etat: EtatSessionExtremaBornes, reponse: ReponseTableauFPrimeBorne): EtatSessionExtremaBornes {
  return soumettreEcran(etat, "tableauFPrime", reponse, (r) => verifierTableauFPrimeBorne(r, tableauFPrimeBorneAttendu(etat.exerciceCourant)));
}

// ============================================================================
// Écrans "valeursExtremums"/"valeursBornes" — N champs numériques, vérifiés comme un ensemble.
// ============================================================================

export function soumettreReponseValeursExtremumsBorne(etat: EtatSessionExtremaBornes, reponses: string[]): EtatSessionExtremaBornes {
  if (refusSaisieExtremaBornes("valeursExtremums", reponses) !== null) return etat;
  return soumettreEcran(etat, "valeursExtremums", reponses, (r) => verifierEnsembleNumeriqueBorne(r, valeursFAuxExtremumsBorne(etat.exerciceCourant)));
}

export function soumettreReponseValeursBornes(etat: EtatSessionExtremaBornes, reponses: string[]): EtatSessionExtremaBornes {
  if (refusSaisieExtremaBornes("valeursBornes", reponses) !== null) return etat;
  return soumettreEcran(etat, "valeursBornes", reponses, (r) => verifierEnsembleNumeriqueBorne(r, valeursFAuxBornes(etat.exerciceCourant)));
}

// ============================================================================
// Écran "comparaison" — identification du max/min absolu parmi toutes les valeurs.
// ============================================================================

export function soumettreReponseComparaisonBorne(etat: EtatSessionExtremaBornes, reponse: ReponseComparaisonBorne): EtatSessionExtremaBornes {
  return soumettreEcran(etat, "comparaison", reponse, (r) => verifierComparaisonBorne(r, etat.exerciceCourant));
}
