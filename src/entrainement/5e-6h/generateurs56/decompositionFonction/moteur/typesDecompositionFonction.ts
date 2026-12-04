// Copie 5e (6h) de `5e-4h/moteur5e/typesDecompositionFonction.ts` (56gen52 ← 5gen2, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDecompositionFonction, GenerateurExerciceDecompositionFonction } from "../../../../5e-4h/core5e/decompositionFonction.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export interface ResultatExerciceDecompositionFonction {
  exercice: ExerciceDecompositionFonction;
  score: number;
  revele: boolean;
}

export interface EtatSessionDecompositionFonction {
  reglages: ReglagesSession5e;
  generateur: GenerateurExerciceDecompositionFonction;
  exerciceCourant: ExerciceDecompositionFonction;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  indexExercice: number;
  resultats: ResultatExerciceDecompositionFonction[];
  terminee: boolean;
}
