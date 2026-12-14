// Copie (64gen56, 6e (4h) « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen176 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
/**
 * Couche B (5e) — moteur de session pour "Limites et asymptotes" (quiz vrai/faux, chapitre 4,
 * 5gen42). N'importe jamais rien de `src/generateurs5e/` — voir `sessionQuizAnalytiqueEspace64.test.ts` pour
 * la preuve avec un générateur factice, même principe que les autres moteurs de ce chantier.
 * Structure identique au quiz vrai/faux du chapitre 3 (`moteur5e/sessionQuizSuites5e.ts`, 5gen41),
 * du chapitre 2 (`moteur5e/sessionQuizTrigonometrie5e.ts`, 5gen40) et du chapitre 1
 * (`moteur5e/sessionQuizFonctions5e.ts`, 5gen39).
 *
 * **Mono-écran, une seule tentative** — jamais `etat.reglages.tentativesMax` : avec exactement 2
 * réponses possibles (Vrai/Faux), un second essai après un échec serait trivialement deviné, donc
 * pédagogiquement sans valeur. Pas d'aide progressive non plus (`niveauAide` inexistant).
 *
 * `moteur/etapeTentatives.ts` (chemin 4e) est réutilisé TEL QUEL — c'est l'unique brique de
 * notation par tentatives sanctionnée comme partagée entre les deux chantiers (CLAUDE.md,
 * "Transversal 3 chantiers"), jamais dupliquée dans `moteur5e/`.
 */
import type { ExerciceQuizAnalytiqueEspace64, GenerateurExerciceQuizAnalytiqueEspace64 } from "../core/quizAnalytiqueEspace64.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { verifierReponseVraiFaux5e } from "./verificationQuizAnalytiqueEspace64";
import type { EtatSessionQuizAnalytiqueEspace64, ResultatExerciceQuizAnalytiqueEspace64 } from "./typesQuizAnalytiqueEspace64";

const POINTS_DE_BASE = 100;
const TENTATIVES_MAX_VRAI_FAUX = 1;

function reglagesEtape(): ReglagesEtape {
  return {
    pointsDeBase: POINTS_DE_BASE,
    tentativesMax: TENTATIVES_MAX_VRAI_FAUX,
  };
}

export function demarrerSessionQuizAnalytiqueEspace64(
  reglages: ReglagesSession5e,
  generateur: GenerateurExerciceQuizAnalytiqueEspace64,
): EtatSessionQuizAnalytiqueEspace64 {
  return {
    reglages,
    generateur,
    indexExercice: 0,
    exerciceCourant: generateur(),
    etapeCourante: demarrerEtapeTentatives(),
    resultats: [],
    terminee: false,
  };
}

function cloturerExerciceOuSuivant(
  etat: EtatSessionQuizAnalytiqueEspace64,
  resultat: ResultatExerciceQuizAnalytiqueEspace64,
): EtatSessionQuizAnalytiqueEspace64 {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;

  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }

  return {
    ...etat,
    resultats,
    indexExercice,
    exerciceCourant: etat.generateur(),
    etapeCourante: demarrerEtapeTentatives(),
  };
}

export function soumettreReponseQuizAnalytiqueEspace64(
  etat: EtatSessionQuizAnalytiqueEspace64,
  reponse: boolean,
): EtatSessionQuizAnalytiqueEspace64 {
  if (etat.terminee) {
    throw new Error("soumettreReponseQuizAnalytiqueEspace64 : la session est déjà terminée");
  }
  const { question, variante } = etat.exerciceCourant as ExerciceQuizAnalytiqueEspace64;

  const etapeCourante = soumettreEtapeTentatives<boolean>(etat.etapeCourante, reponse, {
    ...reglagesEtape(),
    verifier: (r) => verifierReponseVraiFaux5e(question, r),
    revelerReponse: () => {},
  });

  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const resultat: ResultatExerciceQuizAnalytiqueEspace64 = {
    variante,
    question,
    reponseChoisie: reponse,
    score: etapeCourante.score as number,
    revele: etapeCourante.revelee,
  };
  return cloturerExerciceOuSuivant(etat, resultat);
}
