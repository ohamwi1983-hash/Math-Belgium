import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceDouziemes } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDouziemes } from "./index";
import { consigne, hmT, modeleL, PHASES_DOUZIEMES, reponse, situation } from "./format";
import { correctionDetailleeDouziemes } from "./corrigeDetaille";

/**
 * Adaptateur papier de `56gen49` « Règle des douzièmes : hauteur de la marée ». Deux VRAIES questions (exception de
 * `.claude/rules/feuilles-evaluations.md`) : a) heure et hauteur d'eau après k heures-marée par la règle des
 * douzièmes (étapes a, b, c) ; b) hauteur donnée par le modèle sinusoïdal au même instant et comparaison (d).
 * Pas de regroupement : chaque énoncé a ses données propres.
 */

type E = ExerciceDouziemes;
const t = texte;
const f = latex;
const LETTRES = "abcd";

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: situation(e), questions: PHASES_DOUZIEMES.map((p) => ({ consigne: consigne(e, p) })) };
}

function reponseBreve(e: E): FragmentConsigne[] {
  return [t("a) "), ...reponse(e, "hauteur"), t(" ; b) "), ...reponse(e, "modele")];
}

function enoncePapier(e: E): EnoncePapier {
  return {
    section: {
      enteteFragments: situation(e),
      questions: [
        { consigne: [t(`À l'aide de la règle des douzièmes, détermine l'heure et la hauteur d'eau (au centième) ${hmT(e.k)} après le début de la marée.`)] },
        {
          consigne: [
            t("Un modèle sinusoïdal de cette marée est "),
            f(modeleL(e)),
            t(`, où t est le temps en minutes depuis la ${e.variante === "montante" ? "basse" : "pleine"} mer. Calcule la hauteur que donne ce modèle au même instant (au centième) et compare-la à celle de la règle.`),
          ],
        },
      ],
    },
    etapesParQuestion: [["a", "b", "c"], ["d"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return PHASES_DOUZIEMES.map((p, i) => ({ type: "paragraphe", fragments: [t(`${LETTRES[i]}) `), ...reponse(e, p)] }));
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // Méthode imposée (règle et modèle donnés). Aucun piège dans les données. Calculatrice (cosinus en radians) : nombres 1.
  return { ...etapesDuCorrige(correctionDetailleeDouziemes(e), []), methode: 0, piege: 0, nombres: 1 };
}

function bareme(e: E): BaremeExercice {
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Durée et heure-marée : "), ...reponse(e, "duree")], points: 0.75 },
      { sousQuestion: "b", critere: [t("Marnage et douzièmes cumulés : "), ...reponse(e, "marnage")], points: 1 },
      { sousQuestion: "c", critere: [t("Heure et hauteur : "), ...reponse(e, "hauteur")], points: 1.25 },
      { sousQuestion: "d", critere: [t("Modèle et comparaison : "), ...reponse(e, "modele")], points: 1 },
    ],
    erreursFrequentes: [
      { description: [t("Durée « h min » divisée comme un nombre décimal")], cout: "0 pt sur l'heure-marée, suite notée sans double pénalité" },
      { description: [t("Un douzième par heure-marée (au lieu de 1, 2, 3, 3, 2, 1)")], cout: "0 pt sur les douzièmes" },
      { description: [t("Calculatrice en degrés pour le modèle")], cout: "0 pt sur le modèle" },
    ],
    reponsesAcceptees: [[t("Hauteurs à 0,01 m près")], [t("Durée écrite en heures et minutes")]],
  };
}

/** Cas particulier `une-heure` (audit « exercices bidons », décision du professeur du 10/12/2026) : hauteur 1 heure-marée après l'étale — un seul douzième, pas de cumul. */
export function profilDouziemes(e: E): ProfilInstance {
  return { casParticulier: e.k === 1 ? "une-heure" : null, forme: e.variante, calcul: "calculatrice" };
}

export const LIBELLE_CAS_DOUZIEMES = "Inclure un cas particulier (1 heure-marée : un seul douzième)";

export const adaptateurEvaluationDouziemes: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Règle des douzièmes — Évaluation",
  nomFichierBase: "regle-des-douziemes",
  genererInstance: genererExerciceDouziemes,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVarianteId,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeDouziemes,
  bareme,
  enoncePapier,
  profilInstance: profilDouziemes,
  libelleCasParticulier: LIBELLE_CAS_DOUZIEMES,
  calculatriceIndispensable: true,
};
