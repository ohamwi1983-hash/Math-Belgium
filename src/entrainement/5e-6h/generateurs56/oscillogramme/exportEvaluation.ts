import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceOscillogramme } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOscillogramme } from "./index";
import { consigne, figureOscillo, libelle, phasesOscillo, reponse, situation } from "./format";
import { correctionDetailleeOscillo } from "./corrigeDetaille";

/**
 * Adaptateur papier de `56gen50` « Tension et courant alternatifs : lire un oscillogramme ». Oscillogramme : la
 * situation, la figure (`enteteHtml`) et UNE consigne (l'expression de U(t)). Courant : trois VRAIES questions comme
 * l'exercice 20 du manuel (période et fréquence ; I_max, φ et i(t) ; i(0)). Pas de regroupement (figure et
 * réglages propres à chaque instance).
 */

type E = ExerciceOscillogramme;
const t = texte;
const f = latex;
const LETTRES = "abcd";

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: situation(e), enteteHtml: figureOscillo(e), questions: phasesOscillo(e).map((p) => ({ consigne: consigne(e, p) })) };
}

function reponseBreve(e: E): FragmentConsigne[] {
  if (e.variante === "oscillogramme") return [...reponse(e, "phase").slice(2)];
  return [t("a) "), ...reponse(e, "periode"), t(" ; b) "), ...reponse(e, "phase").slice(2), t(" ; c) "), ...reponse(e, "valeur0")];
}

function enoncePapier(e: E): EnoncePapier {
  if (e.variante === "oscillogramme") {
    return {
      section: {
        enteteFragments: situation(e),
        enteteHtml: figureOscillo(e),
        questions: [{ consigne: [t("Détermine l'expression de "), f("U(t)"), t(" : donne "), f("a"), t(", la période, la fréquence, la valeur exacte de "), f("\\omega"), t(" et celle de "), f("\\varphi"), t(", dans "), f("\\left]-\\pi\\,;\\pi\\right]"), t(".")] }],
      },
      etapesParQuestion: [["a", "b", "c", "d"]],
      reponseBreve: reponseBreve(e),
    };
  }
  return {
    section: {
      enteteFragments: situation(e),
      enteteHtml: figureOscillo(e),
      questions: [
        { consigne: [t("Calcule la période et la fréquence de ce courant, et vérifie la période sur le graphique.")] },
        { consigne: [t("Détermine "), f("I_{\\max}"), t(" et le déphasage "), f("\\varphi"), t(" dans "), f("\\left]-\\pi\\,;\\pi\\right]"), t(", puis écris l'expression de "), f("i(t)"), t(".")] },
        { consigne: [t("Calcule la valeur exacte de "), f("i(0)"), t(" et vérifie-la sur le graphique.")] },
      ],
    },
    etapesParQuestion: [["a"], ["b", "c"], ["d"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return phasesOscillo(e).map((p, i) => ({ type: "paragraphe", fragments: [t(`${LETTRES[i]}) `), ...reponse(e, p)] }));
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // Lectures : amplitude (oscillogramme : écran a ; courant : écran b). Méthode imposée par la forme donnée ; aucun
  // piège dans les données ; valeurs exactes (multiples de π, valeurs remarquables).
  return { ...etapesDuCorrige(correctionDetailleeOscillo(e), e.variante === "oscillogramme" ? ["a"] : ["b"]), methode: 0, piege: 0, nombres: 0 };
}

function bareme(e: E): BaremeExercice {
  const poids = e.variante === "oscillogramme" ? [0.75, 1, 0.75, 1.5] : [1, 0.5, 1.5, 1];
  return {
    reponseFinale: reponseBreve(e),
    criteres: phasesOscillo(e).map((p, i) => ({ sousQuestion: LETTRES[i], critere: [t(`${libelle(e, p)} : `), ...reponse(e, p)], points: poids[i] })),
    erreursFrequentes: [
      { description: [t("Divisions comptées sans la sensibilité (ou période laissée en ms)")], cout: "−0,5 (une seule fois)" },
      { description: [t("Écart maximum–minimum pris pour l'amplitude")], cout: "0 pt sur l'amplitude" },
      { description: [f("\\varphi=\\omega t_M-\\dfrac{\\pi}{2}"), t(" (signe inversé)")], cout: "0 pt sur le déphasage" },
      { description: [t("Déphasage juste à 2π près, hors de ]−π ; π]")], cout: "−0,25" },
    ],
    reponsesAcceptees: [[t("Valeurs décimales de ω et de φ si la valeur exacte est aussi écrite")], [t("Tout maximum de la courbe utilisé pour trouver φ, s'il est ramené dans ]−π ; π]")]],
  };
}

export function profilOscillo(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluationOscillo: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Tension et courant alternatifs — Évaluation",
  nomFichierBase: "oscillogramme-tension-courant",
  genererInstance: genererExerciceOscillogramme,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVarianteId,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeOscillo,
  bareme,
  enoncePapier,
  profilInstance: profilOscillo,
};
