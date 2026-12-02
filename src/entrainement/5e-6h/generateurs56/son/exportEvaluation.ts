import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceSon } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSon } from "./index";
import { consigne, figureSon, libelle, phasesSon, reponse, situation } from "./format";
import { correctionDetailleeSon } from "./corrigeDetaille";

/**
 * Adaptateur papier de `56gen48` « Le son : période, fréquence et longueur d'onde ». Énoncé papier = la situation
 * (et la figure du son, `enteteHtml`) + UNE consigne ; les quatre écrans vont au corrigé (« Étape n »). Pas de
 * regroupement : chaque énoncé a ses données propres (courbe ou valeurs).
 */

type E = ExerciceSon;
const t = texte;
const f = latex;
const LETTRES = "abcd";

function construireEnonce(e: E): SectionExercice {
  const fig = figureSon(e);
  return { enteteFragments: situation(e), ...(fig ? { enteteHtml: fig } : {}), questions: phasesSon(e).map((p) => ({ consigne: consigne(e, p) })) };
}

export function consignePapier(e: E): FragmentConsigne[] {
  switch (e.variante) {
    case "lireCourbe":
      return [t("Détermine la période (en secondes), la fréquence et la longueur d'onde (au centième) de ce son, puis écris "), f("p(t)"), t(" sous la forme "), f("A\\sin(\\omega t)"), t(", avec "), f("t"), t(" en secondes et "), f("\\omega"), t(" exacte.")];
    case "deuxSons":
      return [t("Lequel des deux sons est le plus aigu ? Justifie en calculant la période, la fréquence et la longueur d'onde (au centième) de chaque son.")];
    case "frequence":
      return [t("Calcule la période (en secondes), la longueur d'onde (au centième) et la pulsation "), f("\\omega"), t(" exacte du premier son, puis dis lequel des deux sons est le plus aigu. Justifie.")];
    case "longueurOnde":
      return [t("Calcule la période (en secondes), la fréquence et la pulsation "), f("\\omega"), t(" exacte du premier son, puis dis lequel des deux sons a la plus grande longueur d'onde. Justifie.")];
  }
}

function reponseBreve(e: E): FragmentConsigne[] {
  const out: FragmentConsigne[] = [];
  phasesSon(e).forEach((p, i) => {
    if (i) out.push(t(" ; "));
    out.push(...reponse(e, p));
  });
  return out;
}

function enoncePapier(e: E): EnoncePapier {
  const fig = figureSon(e);
  return {
    section: { enteteFragments: situation(e), ...(fig ? { enteteHtml: fig } : {}), questions: [{ consigne: consignePapier(e) }] },
    etapesParQuestion: [["a", "b", "c", "d"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return phasesSon(e).map((p, i) => ({ type: "paragraphe", fragments: [t(`${LETTRES[i]}) `), ...reponse(e, p)] }));
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // Lectures : la période sur la courbe (écran a). Méthode imposée (formules du cours nommées). Piège dans les
  // données : deux sons d'amplitudes différentes (le plus fort n'est pas forcément le plus aigu) — constant.
  const graphique = e.variante === "lireCourbe" || e.variante === "deuxSons";
  return {
    ...etapesDuCorrige(correctionDetailleeSon(e), graphique ? ["a"] : []),
    methode: 0,
    piege: e.variante === "deuxSons" ? 1 : 0,
    nombres: graphique ? 0 : 1,
  };
}

function bareme(e: E): BaremeExercice {
  const poids = [1, 1, 1, 1];
  return {
    reponseFinale: reponseBreve(e),
    criteres: phasesSon(e).map((p, i) => ({ sousQuestion: LETTRES[i], critere: [t(`${libelle(e, p)} : `), ...reponse(e, p)], points: poids[i] })),
    erreursFrequentes: [
      { description: [t("Période gardée en millisecondes dans f = 1/T ou λ = 344·T")], cout: "−0,5 (une seule fois)" },
      { description: [t("Demi-période lue au lieu d'une période")], cout: "0 pt sur la période, suite notée sans double pénalité" },
      { description: [t("Facteur 2 ou π oublié dans ω = 2πf")], cout: "−0,5" },
      { description: [t("Son le plus fort pris pour le plus aigu")], cout: "0 pt sur la comparaison" },
    ],
    reponsesAcceptees: [[t("Période écrite en notation scientifique ou en millisecondes convertie ensuite")], [t("Longueur d'onde à 0,01 m près")]],
  };
}

export function profilSon(e: E): ProfilInstance {
  // `calcul` : 1/f et λ/344 demandent la calculatrice (fréquences données) ; lectures et calculs simples sinon.
  return { casParticulier: null, forme: e.variante, ...(e.variante === "frequence" || e.variante === "longueurOnde" ? { calcul: "calculatrice" as const } : {}) };
}

export const adaptateurEvaluationSon: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Le son : période, fréquence et longueur d'onde — Évaluation",
  nomFichierBase: "son-periode-frequence",
  genererInstance: genererExerciceSon,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVarianteId,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeSon,
  bareme,
  enoncePapier,
  profilInstance: profilSon,
};
