// Copie 5e (6h) de `5e-4h/moteur5e/typesAsymptoteOblique.ts` (56gen60 ← 5gen21, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — types pour 5gen21 ("Asymptote oblique"). Séquence FIXE par variante (même principe
 * que 5gen20, jamais de branche interne variable comme 5gen14) — `ordreComplet` dispatche par
 * `exercice.variante`. "conclureEquationAsymptote" est PARTAGÉE entre les 2 variantes (même écran,
 * même rôle — y=ax+b — indépendant de la technique de résolution utilisée en amont). 3 écrans par
 * variante, AUCUN écran de justification finale séparé (retiré — la limite tendant vers 0 est
 * désormais soit la technique même de la variante "viaLimites", soit implicite pour
 * "divisionEuclidienne").
 */
import type { ExerciceAsymptoteOblique } from "../../../../5e-4h/core5e/asymptoteOblique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export type PhaseAsymptoteOblique = "diviserEuclidienne" | "ecrireFormeDeveloppee" | "calculerCoefficientA" | "calculerCoefficientB" | "conclureEquationAsymptote";

const ORDRE_DIVISION_EUCLIDIENNE: PhaseAsymptoteOblique[] = ["diviserEuclidienne", "ecrireFormeDeveloppee", "conclureEquationAsymptote"];
const ORDRE_VIA_LIMITES: PhaseAsymptoteOblique[] = ["calculerCoefficientA", "calculerCoefficientB", "conclureEquationAsymptote"];

export function ordreComplet(exercice: ExerciceAsymptoteOblique): PhaseAsymptoteOblique[] {
  return exercice.variante === "divisionEuclidienne" ? ORDRE_DIVISION_EUCLIDIENNE : ORDRE_VIA_LIMITES;
}

export function phaseInitiale(exercice: ExerciceAsymptoteOblique): PhaseAsymptoteOblique {
  return ordreComplet(exercice)[0];
}

export function phaseApres(exercice: ExerciceAsymptoteOblique, phase: PhaseAsymptoteOblique): PhaseAsymptoteOblique | "termine" {
  const ordre = ordreComplet(exercice);
  const index = ordre.indexOf(phase);
  return index + 1 < ordre.length ? ordre[index + 1] : "termine";
}

export interface ResultatExerciceAsymptoteOblique {
  exercice: ExerciceAsymptoteOblique;
  scores: Partial<Record<PhaseAsymptoteOblique, number>>;
  /** même principe que `EtatSessionAsymptoteOblique.revelesPartiels` (voir son commentaire) —
   * conservé dans le résultat clos, comme `scores`. */
  revelesPartiels: Partial<Record<PhaseAsymptoteOblique, boolean>>;
}

export interface EtatSessionAsymptoteOblique {
  reglages: ReglagesSession5e;
  generateur: () => ExerciceAsymptoteOblique;
  exerciceCourant: ExerciceAsymptoteOblique;
  phase: PhaseAsymptoteOblique;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  scoresPartiels: Partial<Record<PhaseAsymptoteOblique, number>>;
  /** vrai signal "révélé" par phase, peuplé depuis `etapeCourante.revelee` à la clôture de chaque
   * écran (`sessionAsymptoteOblique.ts::soumettreEcran`) — jusqu'au 2025-10, le récapitulatif
   * déduisait ce signal de `scoresPartiels[phase] === 0`, une heuristique explicitement documentée
   * comme non fiable ici (la pénalité d'aide, soustraite APRÈS le score de tentatives avant le retrait des pénalités, pouvait aussi
   * amener une RÉUSSITE tardive fortement pénalisée à exactement 0) ; champ explicite ajouté
   * pendant le balayage générique (point A) pour corriger ce faux "révélé" potentiel. */
  revelesPartiels: Partial<Record<PhaseAsymptoteOblique, boolean>>;
  indexExercice: number;
  resultats: ResultatExerciceAsymptoteOblique[];
  terminee: boolean;
  derniereEtapeRevelee: boolean;
}
