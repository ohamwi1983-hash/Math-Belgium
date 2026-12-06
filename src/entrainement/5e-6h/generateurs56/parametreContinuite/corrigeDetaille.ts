import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceParametre } from "./index";
import { polyA, simplifierRacine } from "./index";
import { cL, COURS_1, equationL, equationReduiteL, limDroiteL, reponse } from "./format";
import { parN } from "../communContinuite";
import { fr56, latexF } from "../../commun56/fraction56";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen76`, une lettre par écran : a) f(c) et la limite à droite ; b) l'équation
 * de continuité ; c) sa résolution (premier degré ou discriminant), vérification.
 */

const t = texte;
const f = latex;
type E = ExerciceParametre;

function lignesResolution(e: E) {
  const [A, B, C] = e.T;
  if (A === 0) {
    if (B === 0) return [ligne(`${polyA(e.imagePoly)}-\\left(${polyA(e.droitePoly)}\\right)=0`, "on ramène tout dans le premier membre"), ligne(`${C}=0`, "le terme en a disparaît : égalité impossible")];
    return [ligne(equationReduiteL(e), "on ramène tout dans le premier membre"), ligne(`a=${latexF(fr56(-C, B))}`, "on isole a")];
  }
  const D = B * B - 4 * A * C;
  const lignes = [ligne(equationReduiteL(e), "on ramène tout dans le premier membre"), ligne(`\\Delta=${parN(B)}^{2}-4\\cdot ${parN(A)}\\cdot ${parN(C)}=${D}`, "discriminant")];
  if (D < 0) return [...lignes, ligne(`\\Delta=${D}<0`, "aucune solution réelle")];
  if (D === 0) return [...lignes, ligne(`a=\\dfrac{${-B}}{${2 * A}}=${e.solutions[0].l}`, "une seule solution (Δ = 0)")];
  const { k, m } = simplifierRacine(D);
  const racL = m === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${m}}`;
  return [
    ...lignes,
    ligne(`\\sqrt{\\Delta}=${m === 1 ? `\\sqrt{${D}}=${k}` : k === 1 ? `\\sqrt{${D}}` : `\\sqrt{${D}}=${racL}`}`, m === 1 ? "Δ est un carré parfait" : "on simplifie la racine"),
    ligne(`a=\\dfrac{${-B}\\pm ${racL}}{${2 * A}}`, "formule des solutions"),
    ligne(`a_{1}=${e.solutions[0].l}\\ \\text{ et }\\ a_{2}=${e.solutions[1].l}`, "on simplifie"),
  ];
}

export function correctionDetailleeParametre(e: E): EtapeCorrection[] {
  const c = cL(e);
  const verif = e.solutions[0];
  return [
    utilise("a", [t(`La ligne « si x ⩽ ${c.replace("-", "−")} » donne f(${c.replace("-", "−")}) ; à droite, on prend la limite de l'autre ligne. La lettre a reste une lettre ${COURS_1}.`)]),
    calcul("a", [ligne(`f(${c})=${e.substImage}=${polyA(e.imagePoly)}`, `on remplace x par ${c}`.replace("-", "−")), ligne(`${limDroiteL(e)}=${e.substDroite}=${polyA(e.droitePoly)}`, e.justifDroite)]),
    resultat("a", reponse(e, "limites")),
    piege("a", e.variante === "quadratique" ? [t("Oublier d'élever le nombre au carré : "), f(`(a\\cdot ${parN(e.c)})^{2}=${e.c * e.c === 1 ? "" : e.c * e.c}a^{2}`), t(", le carré porte sur les deux facteurs.")] : e.variante === "sinus" ? [t("Remplacer x par 0 à droite : on obtient « 0 ⁄ 0 », il faut la limite remarquable.")] : [t("Utiliser la ligne de droite pour calculer "), f(`f(${c})`), t(".")]),
    utilise("b", [t(`f est continue en c si sa limite en c existe et vaut f(c) ${COURS_1}. À gauche, l'expression est un polynôme : sa limite est f(c). Il reste à égaler f(c) et la limite à droite.`)]),
    calcul("b", [ligne(`f(${c})=${limDroiteL(e)}`, "condition de continuité"), ligne(equationL(e), "on remplace par les expressions de l'étape a")]),
    resultat("b", reponse(e, "equation")),
    piege("b", [t("Oublier que la limite à gauche vaut déjà "), f(`f(${c})`), t(" : une seule équation suffit.")]),
    utilise("c", [t(e.T[0] === 0 ? "Équation du premier degré en a : on isole a." : "Équation du second degré en a : discriminant Δ = b² − 4ac, puis le nombre de solutions selon son signe.")]),
    calcul("c", lignesResolution(e)),
    resultat("c", reponse(e, "solutions")),
    ...(verif
      ? [verification("c", [t("Contrôle avec "), f(`a=${verif.l}`), t(" : "), f(`f(${c})${Number.isInteger(Math.round(polyEval(e.imagePoly, verif.v) * 1e9) / 1e9) ? "=" : "\\approx "}${nbL(polyEval(e.imagePoly, verif.v), 3)}`), t(" et la limite à droite aussi.")])]
      : []),
    piege("c", e.solutions.length === 0 ? [t("Conclure qu'il existe une valeur alors que l'équation n'en a pas : f n'est alors continue en c pour aucun a.")] : e.T[0] === 0 ? [t("Se tromper de signe en isolant a : vérifie en remplaçant a par ta valeur.")] : [t("Oublier une des deux solutions, ou ne pas simplifier la racine.")]),
  ];
}

function polyEval(c: number[], x: number) {
  return c.reduce((acc, k) => acc * x + k, 0);
}
