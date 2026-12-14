// Copie (56gen176, « Géométrie analytique de l'espace », 14/12/2026) du quiz 56gen152 (`quizProduitScalaire`, lui-même copie de 56gen130 via 56gen65) — même mécanique, banque propre.
/**
 * Couche B (5e) — moteur de session pour "Limites et asymptotes" (quiz vrai/faux, chapitre 4,
 * 5gen42). N'importe jamais rien de `src/generateurs5e/` — voir `sessionQuizAnalytiqueEspace.test.ts` pour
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
import type { ExerciceQuizAnalytiqueEspace, GenerateurExerciceQuizAnalytiqueEspace } from "../core/quizAnalytiqueEspace.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { verifierReponseVraiFaux5e } from "./verificationQuizAnalytiqueEspace";
import type { EtatSessionQuizAnalytiqueEspace, ResultatExerciceQuizAnalytiqueEspace } from "./typesQuizAnalytiqueEspace";

const POINTS_DE_BASE = 100;
const TENTATIVES_MAX_VRAI_FAUX = 1;

function reglagesEtape(): ReglagesEtape {
  return {
    pointsDeBase: POINTS_DE_BASE,
    tentativesMax: TENTATIVES_MAX_VRAI_FAUX,
  };
}

export function demarrerSessionQuizAnalytiqueEspace(
  reglages: ReglagesSession5e,
  generateur: GenerateurExerciceQuizAnalytiqueEspace,
): EtatSessionQuizAnalytiqueEspace {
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
  etat: EtatSessionQuizAnalytiqueEspace,
  resultat: ResultatExerciceQuizAnalytiqueEspace,
): EtatSessionQuizAnalytiqueEspace {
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

export function soumettreReponseQuizAnalytiqueEspace(
  etat: EtatSessionQuizAnalytiqueEspace,
  reponse: boolean,
): EtatSessionQuizAnalytiqueEspace {
  if (etat.terminee) {
    throw new Error("soumettreReponseQuizAnalytiqueEspace : la session est déjà terminée");
  }
  const { question, variante } = etat.exerciceCourant as ExerciceQuizAnalytiqueEspace;

  const etapeCourante = soumettreEtapeTentatives<boolean>(etat.etapeCourante, reponse, {
    ...reglagesEtape(),
    verifier: (r) => verifierReponseVraiFaux5e(question, r),
    revelerReponse: () => {},
  });

  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const resultat: ResultatExerciceQuizAnalytiqueEspace = {
    variante,
    question,
    reponseChoisie: reponse,
    score: etapeCourante.score as number,
    revele: etapeCourante.revelee,
  };
  return cloturerExerciceOuSuivant(etat, resultat);
}
