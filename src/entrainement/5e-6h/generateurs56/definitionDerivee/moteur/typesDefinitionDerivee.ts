// Copie 5e (6h) de `5e-4h/moteur5e/typesDefinitionDerivee.ts` (56gen82 ← 5gen26, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — types pour 5gen26 ("Calculer f'(a) par la définition"). N'importe jamais rien de
 * `src/generateurs5e/`.
 *
 * Chaque exercice traverse UNE SEULE FOIS la séquence de 3 écrans ("developper" → "quotient" →
 * "limite") — `phase` reste une simple chaîne (`EcranDefinitionDerivee`), même convention que les
 * autres générateurs 5e à séquence fixe (ex. 5gen21). Contrairement à l'ancienne structure "2
 * passages" (voir `prompt5gen26unevaleurareecriture.md`), `ORDRE_COMPLET` n'a plus besoin d'une
 * dimension supplémentaire.
 */
import type { ExerciceDefinitionDerivee } from "../../../../5e-4h/core5e/definitionDerivee.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export type EcranDefinitionDerivee = "developper" | "quotient" | "limite";

export const ORDRE_COMPLET: EcranDefinitionDerivee[] = ["developper", "quotient", "limite"];

export function phaseInitiale(): EcranDefinitionDerivee {
  return ORDRE_COMPLET[0];
}

/** Famille affine : le taux d'accroissement vaut toujours m, l'écran « quotient » ferait donc
 * recopier la réponse de l'écran « limite » (audit 5c5a, point 27, décision B) — on saute
 * directement de « developper » à « limite », où l'élève donne f'(a) en partant de la définition. */
export const ORDRE_AFFINE: EcranDefinitionDerivee[] = ["developper", "limite"];

export function ordreEcrans(exercice: ExerciceDefinitionDerivee): EcranDefinitionDerivee[] {
  return exercice.famille === "affine" ? ORDRE_AFFINE : ORDRE_COMPLET;
}

export function phaseApres(phase: EcranDefinitionDerivee, exercice?: ExerciceDefinitionDerivee): EcranDefinitionDerivee | "termine" {
  const ordre = exercice ? ordreEcrans(exercice) : ORDRE_COMPLET;
  const index = ordre.indexOf(phase);
  return index + 1 < ordre.length ? ordre[index + 1] : "termine";
}

export interface ResultatExerciceDefinitionDerivee {
  exercice: ExerciceDefinitionDerivee;
  /** Indexé par `EcranDefinitionDerivee` — un score par écran (toujours les 3, séquence fixe). */
  scores: Partial<Record<EcranDefinitionDerivee, number>>;
  /** même principe que `EtatSessionDefinitionDerivee.revelesPartiels` (voir son commentaire). */
  revelesPartiels: Partial<Record<EcranDefinitionDerivee, boolean>>;
}

export interface EtatSessionDefinitionDerivee {
  reglages: ReglagesSession5e;
  generateur: () => ExerciceDefinitionDerivee;
  exerciceCourant: ExerciceDefinitionDerivee;
  phase: EcranDefinitionDerivee;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  scoresPartiels: Partial<Record<EcranDefinitionDerivee, number>>;
  /** vrai signal "révélé" par écran, peuplé depuis `etapeCourante.revelee` à la clôture (même
   * principe que les autres générateurs 5e migrés) — jusqu'au 2025-10, le récapitulatif le
   * déduisait de `scoresPartiels[ecran] === 0` ; champ explicite ajouté pendant le balayage
   * générique (point A). */
  revelesPartiels: Partial<Record<EcranDefinitionDerivee, boolean>>;
  indexExercice: number;
  resultats: ResultatExerciceDefinitionDerivee[];
  terminee: boolean;
  derniereEtapeRevelee: boolean;
}
