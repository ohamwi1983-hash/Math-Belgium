import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceComposee } from "./index";
import { COURS_3, COURS_5, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen103`, une lettre par écran : a) décomposer ; b) u′(x) ; c) g′(u) ;
 * d) règle de la chaîne, puis simplification.
 */

const t = texte;
const f = latex;
type E = ExerciceComposee;

const JUSTIF_G: Record<ExerciceComposee["exterieure"], string> = {
  puissance: "dérivée d'une puissance : n·uⁿ⁻¹",
  inverse: "dérivée d'une puissance d'exposant négatif",
  racine: "dérivée de la racine carrée : 1 ⁄ (2√u)",
  racineCubique: "∛u est u exposant 1 ⁄ 3 : dérivée d'une puissance",
  sin: "la dérivée de sin est cos",
  cos: "la dérivée de cos est −sin",
  tan: "la dérivée de tan est 1 ⁄ cos²",
};

function piegeG(e: E) {
  switch (e.exterieure) {
    case "cos":
      return [t("Oublier le signe « − » : la dérivée de "), f("\\cos u"), t(" est "), f("-\\sin u"), t(".")];
    case "racine":
      return [t("Oublier le 2 du dénominateur : "), f("\\left(\\sqrt{u}\\right)'=\\dfrac{1}{2\\sqrt{u}}"), t(".")];
    case "tan":
      return [t("Écrire "), f("\\dfrac{1}{\\sin^{2}u}"), t(" : c'est "), f("\\cos^{2}u"), t(" qui est au dénominateur.")];
    default:
      return [t("Augmenter l'exposant au lieu de le diminuer de 1.")];
  }
}

export function correctionDetailleeComposee(e: E): EtapeCorrection[] {
  const interieureComposee = e.gabarit === "T-sin2" || e.gabarit === "T-cos3" || e.gabarit === "M-cbrtSin";
  return [
    utilise("a", [t(`f est une fonction composée : on calcule d'abord u(x), puis on applique g ${COURS_5}. La dernière opération faite est la fonction extérieure g.`)]),
    calcul("a", [ligne(`u(x)=${e.uL}`, "ce qu'on calcule en premier"), ligne(`g(u)=${e.gL}`, "ce qu'on applique ensuite"), ligne(`g\\big(u(x)\\big)=${e.fL}=f(x)`, "on vérifie")]),
    resultat("a", reponse(e, "decomposer")),
    piege("a", [t("Échanger les deux fonctions : la fonction intérieure est celle qu'on calcule en premier.")]),
    utilise("b", [t(interieureComposee ? `u est elle-même une composée simple : dérivée de la fonction trigonométrique ${COURS_3}, multipliée par la dérivée de son argument.` : `Dérivées usuelles et règles de calcul ${COURS_3}.`)]),
    calcul("b", [ligne(`u'(x)=${e.upL}`, interieureComposee ? "on dérive, puis on multiplie par la dérivée de l'argument" : "on dérive terme par terme")]),
    resultat("b", reponse(e, "deriveeU")),
    piege("b", e.gabarit === "T-cos3" || e.gabarit === "M-racineCos" ? [t("Oublier le « − » de la dérivée du cosinus.")] : [t("Oublier la dérivée d'une constante (elle vaut 0) ou d'un facteur constant (il reste).")]),
    utilise("c", [t(`Dérivée usuelle ${COURS_3}, écrite avec la lettre u à la place de x.`)]),
    calcul("c", [ligne(`g'(u)=${e.gpL}`, JUSTIF_G[e.exterieure])]),
    resultat("c", reponse(e, "deriveeG")),
    piege("c", piegeG(e)),
    utilise("d", [t(`Règle de la chaîne ${COURS_5} : f′(x) = g′(u(x)) · u′(x).`)]),
    calcul("d", [ligne(`f'(x)=g'\\big(u(x)\\big)\\cdot u'(x)`, "règle de la chaîne"), ligne(`f'(x)=${e.brutL}`, "on remplace u par u(x) dans g′, et on multiplie par u′(x)"), ligne(`f'(x)=${e.fpL}`, "on simplifie")]),
    resultat("d", [f(`f'(x)=${e.fpL}`)]),
    piege("d", [t("Oublier le facteur u′(x), ou calculer g′(x) au lieu de g′(u(x)).")]),
  ];
}
