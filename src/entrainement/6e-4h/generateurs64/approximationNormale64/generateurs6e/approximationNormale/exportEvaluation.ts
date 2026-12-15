// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/approximationNormale/exportEvaluation.ts` (64gen94, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../../../export/genererFeuilleExercices";
import { texte } from "../../../../../export/corrigeTableau";
import type { ExerciceAN } from "../../core6e/approximationNormale";
import { phases } from "../../core6e/approximationNormale";
import { consigne, enonce, question, reponse } from "../../ui6e/formatApproximationNormale";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceAN } from "./index";
import { correctionDetailleeAN } from "./corrigeDetaille";

/**
 * Adaptateur papier de `64gen94` « Approximer une loi binomiale par une loi normale » (copie de `6gen118` sans la
 * correction de continuité). Énoncé papier = situation + X suit B(n ; p) + la question en une consigne IDENTIQUE pour les
 * deux verdicts (« Les conditions du cours permettent-elles… ? Si oui, estime… ; sinon, calcule… avec la loi binomiale.
 * Arrondis au dix-millième. ») ; les écrans deviennent les étapes du corrigé (a–d si approximable, a–c sinon). Le verdict est tiré dans chaque série, jamais dans
 * `forme` (= l'événement) ; niveau et durée CONSTANTS pour les deux verdicts (critères fixes : sinon le
 * niveau imprimé sur la feuille trahirait la réponse). `besoinTablePhi` pour TOUTES les instances (la
 * table jointe ne doit pas trahir le verdict). `calculatriceIndispensable` : la loi binomiale exacte
 * (n jusqu'à 200, sommes de termes) et σ = √(np(1 − p)) ne se font pas à la main ; aucun `calcul` au
 * profil (verdict et modélisation évalués, tiré en « autorisée »). Aucun cas particulier.
 * Regroupement écarté : situation propre à chaque instance.
 */

type E = ExerciceAN;
const t = texte;
const fr = (x: unknown) => x as FragmentConsigne[];

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: fr([...enonce(e), { type: "texte", valeur: " " }, ...question(e)]), questions: phases(e).map((p) => ({ consigne: fr(consigne(e, p)) })) };
}

function reponseBreve(e: E): FragmentConsigne[] {
  return e.approximable ? [...fr(reponse(e, "verdict")), t(" "), ...fr(reponse(e, "proba"))] : [...fr(reponse(e, "condition")), t(" : pas d'approximation normale. "), ...fr(reponse(e, "exacte"))];
}

function enoncePapier(e: E): EnoncePapier {
  return {
    section: { enteteFragments: fr(enonce(e)), questions: [{ consigne: fr(question(e)) }] },
    etapesParQuestion: [phases(e).map((_p, i) => "abcd"[i]!)],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return [{ type: "paragraphe", fragments: reponseBreve(e) }];
}

function criteresDifficulte(_e: E): CriteresDifficulte {
  return { etapesTransformation: 3, etapesLecture: 1, methode: 1, piege: 0, nombres: 1, sansCharge: true };
}

function bareme(e: E): BaremeExercice {
  if (!e.approximable)
    return {
      reponseFinale: reponseBreve(e),
      criteres: [
        { sousQuestion: "a", critere: [t("Conditions vérifiées une à une")], points: 1 },
        { sousQuestion: "b", critere: [t("Condition en défaut : "), ...fr(reponse(e, "condition"))], points: 1 },
        { sousQuestion: "c", critere: [t("Probabilité exacte (loi binomiale) : "), ...fr(reponse(e, "exacte"))], points: 2 },
      ],
      erreursFrequentes: [
        { description: [t("Approximation normale faite malgré une condition non remplie (inégalité stricte ignorée)")], cout: "0 pt sur les étapes 1 et 2" },
        { description: [t("Cumul mal écrit (« au moins », « entre »)")], cout: "moitié des points de l'étape 3" },
      ],
      reponsesAcceptees: [[t("Valeur de la loi binomiale de la calculatrice, arrondie au dix-millième")]],
    };
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Conditions vérifiées : "), ...fr(reponse(e, "verdict"))], points: 1 },
      { sousQuestion: "b", critere: [t("Paramètres : "), ...fr(reponse(e, "parametres"))], points: 1 },
      { sousQuestion: "c", critere: [t("Standardisation : "), ...fr(reponse(e, "z"))], points: 1 },
      { sousQuestion: "d", critere: [t("Lecture de la table et résultat : "), ...fr(reponse(e, "proba"))], points: 1 },
    ],
    erreursFrequentes: [
      { description: [t("σ = np(1 − p) (racine oubliée)")], cout: "0 pt sur l'étape 2" },
      ...(e.variante === "auMoins" ? [{ description: [t("Φ(z) donnée au lieu de 1 − Φ(z)")], cout: "moitié des points de l'étape 4" }] : []),
    ],
    reponsesAcceptees: [[t("z au centième (σ arrondi admis) et la valeur correspondante de la table ; la valeur de la loi normale de la calculatrice avec les mêmes bornes")]],
  };
}

/** `forme` = événement (jamais le verdict « approximable ? »). */
export function profilAN(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluationAN: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Approximer une loi binomiale par une loi normale — Évaluation",
  nomFichierBase: "approximation-normale",
  genererInstance: genererExerciceAN,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVariante,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeAN,
  bareme,
  enoncePapier,
  profilInstance: profilAN,
  calculatriceIndispensable: true,
  besoinTablePhi: true,
};
