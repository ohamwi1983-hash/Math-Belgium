// Copie 5e (6h) de `5e-4h/moteur5e/sessionComposeeGraphique.ts` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B — moteur de session pour 5gen4 ("Composée de fonctions et image d'un réel — lecture
 * graphique"). N'importe jamais rien de `src/generateurs5e/` — voir
 * `sessionComposeeGraphique.test.ts` pour la preuve avec un générateur factice.
 *
 * Un niveau d'imbrication de plus que les autres moteurs 5e : exercice → questions (4-5) → écran.
 * Chaque question est un écran À PART ENTIÈRE (existence/valeur du résultat final f(g(a)), un seul
 * bouton "Valider"), les 2 courbes restant persistantes sur toutes les questions d'un même exercice.
 * Le champ intermédiaire g(a) n'est plus scoré séparément (retiré, retour utilisateur direct) —
 * seule sa LECTURE reste guidée par l'aide (voir `NIVEAU_AIDE_MAX_QUESTION` ci-dessous).
 */
import type { ExerciceComposeeGraphique, GenerateurExerciceComposeeGraphique, QuestionComposeeGraphique } from "../../../../5e-4h/core5e/composeeGraphique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import type { EtatSessionComposeeGraphique, ResultatExerciceComposeeGraphique, ResultatQuestionComposeeGraphique } from "./typesComposeeGraphique";
import type { ReponseQuestionComposeeGraphique } from "./verificationComposeeGraphique";
import { diagnostiquerReponseQuestion, verifierReponseQuestion } from "./verificationComposeeGraphique";

const POINTS_DE_BASE = 100;

/** Plafond d'aide FIXE à 2 (E.7, `promptcorrectionsregroupees.md`) : l'aide ne porte QUE sur
 * l'étape g(8) (lire la valeur intermédiaire b) — palier 1 un rappel textuel, palier 2 le point
 * révélé sur le graphe de la fonction interne (voir `CourbeGraph.tsx`/`App5gen4.tsx`) — jamais
 * d'aide pour l'étape f(g(8)) (existence/valeur du résultat final), quelle que soit la question. */
export const NIVEAU_AIDE_MAX_QUESTION = 2;

export function niveauAideMaxQuestion(_question: QuestionComposeeGraphique): number {
  return NIVEAU_AIDE_MAX_QUESTION;
}

function questionCourante(exercice: ExerciceComposeeGraphique, indexQuestion: number): QuestionComposeeGraphique {
  return exercice.questions[indexQuestion];
}

function etatInitialExercice(exercice: ExerciceComposeeGraphique): Pick<EtatSessionComposeeGraphique, "exerciceCourant" | "indexQuestion" | "etapeCourante" | "niveauAide" | "resultatsQuestionsExercice"> {
  return { exerciceCourant: exercice, indexQuestion: 0, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, resultatsQuestionsExercice: [] };
}

export function demarrerSessionComposeeGraphique(reglages: ReglagesSession5e, generateur: GenerateurExerciceComposeeGraphique): EtatSessionComposeeGraphique {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitialExercice(generateur()) };
}

function reglagesEtape(etat: EtatSessionComposeeGraphique): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionComposeeGraphique): EtatSessionComposeeGraphique {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  const question = questionCourante(etat.exerciceCourant, etat.indexQuestion);
  if (etat.niveauAide >= niveauAideMaxQuestion(question)) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cette question");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionComposeeGraphique, resultat: ResultatExerciceComposeeGraphique): EtatSessionComposeeGraphique {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitialExercice(etat.generateur()) };
}

export function soumettreReponseQuestion(etat: EtatSessionComposeeGraphique, reponse: ReponseQuestionComposeeGraphique): EtatSessionComposeeGraphique {
  if (etat.terminee) throw new Error("soumettreReponseQuestion : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const question = questionCourante(exercice, etat.indexQuestion);
  // Audit 5e ch. 1 (lot B) : une valeur ILLISIBLE ne consomme aucune tentative (l'écran affiche un
  // message) — avant, 3 × « abc(( » révélait la réponse.
  if (diagnostiquerReponseQuestion(question, reponse) === "parse_error") return etat;

  // Le choix « Existe / N'existe pas » est un choix FERMÉ : une seule tentative (règle du site, audit
  // du chapitre 1 de 5e, décision D). Un mauvais choix clôt la question ; les tentatives restantes ne
  // servent qu'à la VALEUR, une fois l'existence bien choisie.
  const choixExistenceFaux = reponse.resultatExiste !== question.resultatExiste;
  const etapeCourante = soumettreEtapeTentatives<ReponseQuestionComposeeGraphique>(etat.etapeCourante, reponse, {
    ...reglagesEtape(etat),
    ...(choixExistenceFaux ? { tentativesMax: 1 } : {}),
    verifier: (r) => verifierReponseQuestion(question, r),
    revelerReponse: () => {},
  });

  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const score = etapeCourante.score as number;
  const resultatQuestion: ResultatQuestionComposeeGraphique = {
    question,
    score,
    revele: etapeCourante.revelee,
  };
  const resultatsQuestionsExercice = [...etat.resultatsQuestionsExercice, resultatQuestion];
  const indexQuestionSuivant = etat.indexQuestion + 1;

  if (indexQuestionSuivant < exercice.questions.length) {
    return { ...etat, resultatsQuestionsExercice, indexQuestion: indexQuestionSuivant, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0 };
  }

  return cloturerExerciceOuSuivant(etat, { exercice, resultatsQuestions: resultatsQuestionsExercice });
}
