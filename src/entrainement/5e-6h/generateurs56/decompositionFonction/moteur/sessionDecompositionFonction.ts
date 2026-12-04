// Copie 5e (6h) de `5e-4h/moteur5e/sessionDecompositionFonction.ts` (56gen52 ← 5gen2, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B — moteur de session pour 5gen2 ("Décomposer une fonction composée"). Écran UNIQUE (pas
 * de phases multiples, contrairement à 5gen1) — voir `sessionDecompositionFonction.test.ts` pour la
 * preuve avec un générateur factice, jamais `src/generateurs5e/` importé ici.
 */
import type { ExerciceDecompositionFonction, GenerateurExerciceDecompositionFonction } from "../../../../5e-4h/core5e/decompositionFonction.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import type { EtatSessionDecompositionFonction, ResultatExerciceDecompositionFonction } from "./typesDecompositionFonction";
import { diagnostiquerDecomposition, verifierDecomposition } from "../../../../5e-4h/moteur5e/verificationDecompositionFonction";

const POINTS_DE_BASE = 100;

/** Plafond d'aide DYNAMIQUE par exercice (même principe que gen17, 4e) : le niveau 3 ("cette
 * couche finale s'applique au résultat précédent, pas à x") n'a de sens que si la couche finale
 * est effectivement un habillage affine — 2 niveaux seulement sinon. */
export function niveauAideMaxDecomposition(exercice: ExerciceDecompositionFonction): number {
  return exercice.couches[exercice.couches.length - 1].estAffineFinale ? 3 : 2;
}

function etatInitial(exercice: ExerciceDecompositionFonction): Pick<EtatSessionDecompositionFonction, "exerciceCourant" | "etapeCourante" | "niveauAide"> {
  return { exerciceCourant: exercice, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0 };
}

export function demarrerSessionDecompositionFonction(reglages: ReglagesSession5e, generateur: GenerateurExerciceDecompositionFonction): EtatSessionDecompositionFonction {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionDecompositionFonction): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionDecompositionFonction): EtatSessionDecompositionFonction {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= niveauAideMaxDecomposition(etat.exerciceCourant)) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

export function soumettreReponseDecomposition(etat: EtatSessionDecompositionFonction, lignes: string[]): EtatSessionDecompositionFonction {
  if (etat.terminee) throw new Error("soumettreReponseDecomposition : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  // Audit 5e ch. 1 (lot B) : une saisie ILLISIBLE ne consomme aucune tentative (l'écran affiche
  // un message ; avant, 3 × « abc(( » révélait la réponse).
  if (diagnostiquerDecomposition(exercice, lignes) === "parse_error") return etat;

  const etapeCourante = soumettreEtapeTentatives<string[]>(etat.etapeCourante, lignes, {
    ...reglagesEtape(etat),
    verifier: (r) => verifierDecomposition(exercice, r),
    revelerReponse: () => {},
  });

  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const score = etapeCourante.score as number;
  const resultat: ResultatExerciceDecompositionFonction = { exercice, score, revele: etapeCourante.revelee };
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;

  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}
