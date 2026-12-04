import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { valF } from "../../commun56/fraction56";
import { nbL } from "../../commun56/lecture56";
import { polyL } from "../communRbarre56/ecriture";
import type { ExerciceED } from "./index";
import { evaluerF } from "./index";
import { COURS, ecartL, fMoinsB, margeL, nombreL, reponse, xMoinsA } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen68` (cours, point 5), une lettre par écran : a) la
 * définition ; b) l'écart écrit (ou majoré) avec une seule constante k ; c) δ (ou r) pour la marge donnée,
 * contrôle numérique ; d) δ (ou r) en fonction de ε (ou de B), « tout δ plus petit convient aussi ».
 */

const t = texte;
const f = latex;

function lignesEcart(e: ExerciceED) {
  const k = e.k;
  switch (e.variante) {
    case "affine":
      return [
        e.a === 0 ? ligne(`${fMoinsB(e.b)}=${polyL([e.m, e.p - e.b])}`, "on remplace f(x)") : ligne(`${fMoinsB(e.b)}=${polyL([e.m, e.p - e.b])}=${e.m}(${xMoinsA(e.a)})`, "on remplace f(x), puis on met " + `${e.m}`.replace("-", "−") + " en évidence"),
        ligne(`${ecartL(e)}=${k}\\,|${xMoinsA(e.a)}|`, "la valeur absolue d'un produit"),
      ];
    case "oscillante":
      return [ligne(`${ecartL(e)}=${k}\\,|${xMoinsA(e.a)}|\\cdot\\left|\\${e.trig}\\left(\\dfrac{1}{${xMoinsA(e.a)}}\\right)\\right|`, "valeur absolue d'un produit"), ligne(`${ecartL(e)}\\leq ${k}\\,|${xMoinsA(e.a)}|`, `le ${e.trig === "sin" ? "sinus" : "cosinus"} est au plus 1 en valeur absolue`)];
    case "infinie":
      return [ligne(`|f(x)|=\\dfrac{${k}}{|${xMoinsA(e.a)}|}`, "valeur absolue d'un quotient")];
    case "infini":
      return [ligne(`${fMoinsB(e.b)}=${e.m < 0 ? "-" : ""}\\dfrac{${k}}{x}`, "on remplace f(x)"), ligne(`${ecartL(e)}=\\dfrac{${k}}{|x|}`, "valeur absolue d'un quotient")];
  }
}

function lignesSeuil(e: ExerciceED, m: string, res: string) {
  const k = e.k;
  if (e.variante === "infinie") {
    return [ligne(`0<|${xMoinsA(e.a)}|<\\delta\\ \\Longrightarrow\\ |f(x)|>\\dfrac{${k}}{\\delta}`, "plus le dénominateur est petit, plus le quotient est grand"), ligne(`\\dfrac{${k}}{\\delta}\\geq ${m}\\iff\\delta\\leq\\dfrac{${k}}{${m}}${res ? `=${res}` : ""}`, "il suffit que ce quotient dépasse le seuil")];
  }
  if (e.variante === "infini") {
    return [ligne(`|x|>r\\ \\Longrightarrow\\ ${ecartL(e)}<\\dfrac{${k}}{r}`, "plus x est grand, plus le quotient est petit"), ligne(`\\dfrac{${k}}{r}\\leq ${m}\\iff r\\geq\\dfrac{${k}}{${m}}${res ? `=${res}` : ""}`, "il suffit que ce quotient soit au plus la marge")];
  }
  return [ligne(`|${xMoinsA(e.a)}|<\\delta\\ \\Longrightarrow\\ ${ecartL(e)}<${k}\\,\\delta`, "écart de l'étape b"), ligne(`${k}\\,\\delta\\leq ${m}\\iff\\delta\\leq\\dfrac{${m}}{${k}}${res ? `=${res}` : ""}`, "il suffit que k·δ ne dépasse pas la marge")];
}

export function correctionDetailleeED(e: ExerciceED): EtapeCorrection[] {
  const bonne = e.options.find((o) => o.id === "bonne")!;
  const marge = valF(e.marge);
  const seuil = valF(e.seuil);
  // Contrôle numérique : un x à 90 % de la distance permise (ou 10 % au-delà de r).
  const x0 = e.variante === "infini" ? e.cote * seuil * 1.1 : e.variante === "infinie" ? e.a + e.cote * 0.9 * seuil : e.a + 0.9 * seuil;
  const v = evaluerF(e, x0);
  const ecart = e.variante === "infinie" ? Math.abs(v) : Math.abs(v - e.b);
  const lettre = e.variante === "infini" ? "r" : "δ";
  return [
    utilise("a", [t(e.variante === "infinie" ? `Définition d'une limite infinie d'un seul côté ${COURS} : pour tout seuil B > 0, il existe une distance δ > 0 qui garantit que f(x) dépasse le seuil.` : e.variante === "infini" ? `Définition d'une limite à l'infini ${COURS} : pour toute marge ε > 0, il existe un nombre r > 0 au-delà duquel f(x) reste à moins de ε de b.` : `Définition de la limite ${COURS} : pour toute marge ε > 0, il existe une distance δ > 0 telle que x à moins de δ de a donne f(x) à moins de ε de b.`)]),
    calcul("a", [ligne(bonne.latex, "on remplace a, b et f par ceux de l'énoncé")]),
    resultat("a", reponse(e, "definition")),
    piege("a", [t("Échanger « pour tout » et « il existe » : l'énoncé ne dit plus du tout la même chose.")]),
    utilise("b", [t(e.variante === "oscillante" ? "On écrit l'écart, puis on majore le sinus (ou le cosinus) par 1 en valeur absolue." : "On écrit l'écart avec l'expression de f, puis on le simplifie.")]),
    calcul("b", lignesEcart(e)),
    resultat("b", reponse(e, "majorer")),
    piege("b", [t("Oublier la valeur absolue : k est toujours positif.")]),
    utilise("c", [t(`On cherche jusqu'où on peut aller pour que l'écart respecte la marge. Tout ${lettre} ${e.variante === "infini" ? "plus grand" : "plus petit (et positif)"} convient aussi.`)]),
    calcul("c", lignesSeuil(e, nombreL(e.marge), nombreL(e.seuil))),
    resultat("c", reponse(e, "seuilNum")),
    verification("c", [t("Contrôle : pour "), f(`x=${nbL(x0, 7)}`), t(", "), f(`${ecartL(e)}\\approx ${nbL(ecart, ecart > 100 ? 1 : 7)}`), t(e.variante === "infinie" ? `, plus grand que ${nbL(marge, 7).replace("{,}", ",")}.` : `, plus petit que ${nbL(marge, 7).replace("{,}", ",")}.`)]),
    piege("c", [t(e.variante === "infini" ? "Prendre r = ε : la condition porte sur un seuil pour x, pas sur la marge." : e.variante === "infinie" ? "Prendre δ = B : plus le seuil B est grand, plus δ doit être petit." : "Prendre δ = ε : l'écart peut aller jusqu'à k fois δ.")]),
    utilise("d", [t(`Même calcul avec une marge quelconque ${margeL(e) === "B" ? "B" : "ε"} : on obtient une formule valable pour toutes les marges.`)]),
    calcul("d", lignesSeuil(e, margeL(e), "")),
    resultat("d", reponse(e, "seuilFormule")),
    verification("d", [t("Avec la marge de l'étape c, la formule redonne "), f(`${e.variante === "infini" ? "r" : "\\delta"}=${nombreL(e.seuil)}`), t(".")]),
    piege("d", [t(e.variante === "infinie" ? "Écrire la fraction à l'envers (δ = B sur k)." : e.variante === "infini" ? "Écrire la fraction à l'envers (r = ε sur k)." : "Multiplier ε par k au lieu de le diviser.")]),
  ];
}
