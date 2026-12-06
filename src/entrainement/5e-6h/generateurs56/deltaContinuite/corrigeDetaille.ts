import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { valF } from "../../commun56/fraction56";
import { nbL } from "../../commun56/lecture56";
import { polyL } from "../communRbarre56/ecriture";
import type { ExerciceDC } from "./index";
import { evaluerF } from "./index";
import { COURS_2, ecartL, fMoinsB, nombreL, reponse, xMoinsA, xPlusA } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen80` (copie adaptée de `epsilonDelta/corrigeDetaille.ts`), une lettre
 * par écran : a) le critère ; b) l'écart avec une constante k ; c) δ pour la marge donnée, contrôle numérique ; d) δ en
 * fonction de ε.
 */

const t = texte;
const f = latex;
type E = ExerciceDC;

function lignesEcart(e: E) {
  if (e.variante === "affine")
    return [ligne(`${fMoinsB(e.b)}=${polyL([e.m, e.p - e.b])}=${e.m}(${xMoinsA(e.a)})`, "on remplace f(x), puis on met le coefficient de x en évidence"), ligne(`${ecartL(e)}=${e.k}\\,|${xMoinsA(e.a)}|`, "valeur absolue d'un produit")];
  if (e.variante === "constante") return [ligne(`${ecartL(e)}=|${e.p}-${e.p < 0 ? `(${e.p})` : e.p}|=0=0\\cdot|${xMoinsA(e.a)}|`, "f(x) = f(a) pour tout x")];
  return [
    ligne(`${ecartL(e)}=|x^{2}-${e.a * e.a}|=|${xMoinsA(e.a)}|\\cdot|${xPlusA(e.a)}|`, "différence de deux carrés"),
    ligne(`|${xMoinsA(e.a)}|<1\\ \\Longrightarrow\\ ${e.a - 1}<x<${e.a + 1}`, "on impose une distance au plus 1"),
    ligne(`\\Longrightarrow\\ ${2 * e.a - 1}<${xPlusA(e.a)}<${2 * e.a + 1}\\ \\Longrightarrow\\ |${xPlusA(e.a)}|<${e.k}`, "on ajoute " + `${e.a}`.replace("-", "−")),
  ];
}

function lignesSeuil(e: E, m: string, res: string) {
  if (e.variante === "constante") return [ligne(`${ecartL(e)}=0<${m}`, "vrai pour tout x, quel que soit δ")];
  if (e.variante === "carre")
    return [
      ligne(`\\delta\\leqslant 1\\ \\text{et}\\ |${xMoinsA(e.a)}|<\\delta\\ \\Longrightarrow\\ ${ecartL(e)}<${e.k}\\,\\delta`, "écart de l'étape b"),
      ligne(`${e.k}\\,\\delta\\leqslant ${m}\\iff\\delta\\leqslant\\dfrac{${m}}{${e.k}}`, "il suffit que k·δ ne dépasse pas la marge"),
      ligne(`\\delta=\\min\\left(1\\,;\\,\\dfrac{${m}}{${e.k}}\\right)${res ? `=${res}` : ""}`, "on garde les deux conditions"),
    ];
  return [ligne(`|${xMoinsA(e.a)}|<\\delta\\ \\Longrightarrow\\ ${ecartL(e)}<${e.k}\\,\\delta`, "écart de l'étape b"), ligne(`${e.k}\\,\\delta\\leqslant ${m}\\iff\\delta\\leqslant\\dfrac{${m}}{${e.k}}${res ? `=${res}` : ""}`, "il suffit que k·δ ne dépasse pas la marge")];
}

export function correctionDetailleeDC(e: E): EtapeCorrection[] {
  const bonne = e.options.find((o) => o.id === "bonne")!;
  const marge = valF(e.marge);
  const seuil = valF(e.seuil);
  const x0 = e.a + 0.9 * seuil;
  const ecart = Math.abs(evaluerF(e, x0) - e.b);
  return [
    utilise("a", [t(`Critère de continuité ${COURS_2} : pour toute marge ε > 0, il existe une distance δ > 0 telle que tout x du domaine à moins de δ de a donne f(x) à moins de ε de f(a). C'est la définition de la limite en a, avec f(a) comme limite.`)]),
    calcul("a", [ligne(bonne.latex, "on remplace a et f(a) par ceux de l'énoncé")]),
    resultat("a", reponse(e, "definition")),
    piege("a", [t("Échanger « pour tout » et « il existe » : l'énoncé ne dit plus du tout la même chose.")]),
    utilise("b", [t(e.variante === "carre" ? "On factorise l'écart, puis on limite x à une distance 1 de a pour majorer l'autre facteur." : "On écrit l'écart avec l'expression de f, puis on le simplifie.")]),
    calcul("b", lignesEcart(e)),
    resultat("b", reponse(e, "majorer")),
    piege("b", e.variante === "carre" ? [t("Majorer |x + a| par 2|a| : x peut s'éloigner de a, il faut ajouter la distance 1.")] : [t("Oublier la valeur absolue : k est toujours positif.")]),
    utilise("c", [t(e.variante === "constante" ? "L'écart est toujours nul : n'importe quelle distance δ > 0 convient." : "On cherche jusqu'où x peut s'éloigner de a pour que l'écart reste plus petit que ε. Tout δ plus petit (et positif) convient aussi.")]),
    calcul("c", lignesSeuil(e, nombreL(e.marge), nombreL(e.seuil))),
    resultat("c", reponse(e, "seuilNum")),
    verification("c", [t("Contrôle : pour "), f(`x=${nbL(x0, 7)}`), t(", "), f(`${ecartL(e)}\\approx ${nbL(ecart, 7)}`), t(`, plus petit que ${nbL(marge, 7).replace("{,}", ",")}.`)]),
    piege("c", [t(e.variante === "constante" ? "Croire qu'il faut un δ particulier : ici tous conviennent." : "Prendre δ = ε : l'écart peut aller jusqu'à k fois δ.")]),
    utilise("d", [t("Même calcul avec une marge quelconque ε : on obtient une formule valable pour toutes les marges.")]),
    calcul("d", lignesSeuil(e, "\\varepsilon", "")),
    resultat("d", reponse(e, "seuilFormule")),
    verification("d", [t("Avec la marge de l'étape c, la formule redonne "), f(`\\delta=${nombreL(e.seuil)}`), t(".")]),
    piege("d", [t(e.variante === "carre" ? "Oublier le « min » : pour une grande marge, ε ⁄ k dépasse 1 et l'encadrement de l'étape b ne tient plus." : e.variante === "constante" ? "Chercher une formule compliquée : une constante positive suffit." : "Multiplier ε par k au lieu de le diviser.")]),
  ];
}
