import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { nbL } from "../../commun56/lecture56";
import type { ExerciceSW } from "./index";
import { evaluerF, facteurBon, kfL, limitesBornes, mxL, trigL } from "./index";
import { bonneBorne, COURS, domaineL, ecartL, encadrementL, limL, nomTrig, pointL, reponse, valL } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen69` (cours, point 6), une lettre par écran : a) de
 * −1 ≤ T ≤ 1 à l'encadrement de f ; b) limites des deux bornes ; c) théorème du sandwich (ou de
 * comparaison), ou pas de conclusion quand les bornes ont des limites différentes.
 */

const t = texte;
const f = latex;

export function correctionDetailleeSW(e: ExerciceSW): EtapeCorrection[] {
  const b = bonneBorne(e);
  const K = Math.abs(e.k);
  const fa = facteurBon(e);
  const [lg, lh] = limitesBornes(e);
  const T = trigL(e);
  const lignesA = [ligne(`\\left|${T}\\right|\\leq 1`, `${nomTrig(e)} est compris entre −1 et 1`)];
  if (e.variante === "comparaison") {
    lignesA.push(ligne(`${ecartL(e)}\\leq ${K}`, "on multiplie par " + K));
  } else {
    lignesA.push(ligne(`${ecartL(e)}\\leq ${kfL(K, fa, e.a)}`, fa === "un" ? `on multiplie par ${K}` : "on multiplie par un nombre positif"));
  }
  lignesA.push(ligne(encadrementL(b), e.variante === "comparaison" ? "on ajoute le terme en x" : e.b === 0 ? "|f(x)| ≤ M équivaut à −M ≤ f(x) ≤ M" : "on ajoute " + `${e.b}`.replace("-", "−")));
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`On part du fait que ${nomTrig(e)} est compris entre −1 et 1. On multiplie par un nombre positif (l'ordre ne change pas), puis on ajoute le reste de f.`)]),
    calcul("a", lignesA),
    resultat("a", reponse(e, "encadrement")),
    piege("a", [t(fa === "abs" ? "Multiplier par x − a sans valeur absolue : pour x < a, l'ordre s'inverse." : fa === "inverseAbs" ? "Diviser par x sans valeur absolue : pour x < 0, l'ordre s'inverse." : "Oublier le facteur ou le terme constant de f.")]),
  ];
  const lignesB = [ligne(`${limL(e)}\\left(${b.gauche}\\right)=${valL(lg)}`, e.variante === "comparaison" ? `signe de ${mxL(e.m).replace("-", "−")}` : fa === "un" ? "une constante" : "le facteur tend vers 0"), ligne(`${limL(e)}\\left(${b.droite}\\right)=${valL(lh)}`, e.variante === "comparaison" ? "même raison" : fa === "un" ? "une constante" : "le facteur tend vers 0")];
  const etapeB: EtapeCorrection[] = [
    utilise("b", [t(`On calcule séparément la limite de chaque borne en ${pointL(e).replace("+\\infty", "+∞").replace("-\\infty", "−∞").replace("-", "−")}.`)]),
    calcul("b", lignesB),
    resultat("b", reponse(e, "limites")),
    piege("b", [t("Oublier le terme constant dans la limite d'une borne.")]),
  ];
  let lignesC;
  let utiliseC: string;
  if (e.variante === "comparaison") {
    const plus = lg > 0;
    utiliseC = `Théorème de comparaison ${COURS} : ${plus ? "si f(x) ≥ g(x) et si g tend vers +∞, f tend vers +∞" : "si f(x) ≤ h(x) et si h tend vers −∞, f tend vers −∞"}.`;
    lignesC = [ligne(plus ? `f(x)\\geq ${b.gauche}\\ \\text{et}\\ ${limL(e)}\\left(${b.gauche}\\right)=+\\infty` : `f(x)\\leq ${b.droite}\\ \\text{et}\\ ${limL(e)}\\left(${b.droite}\\right)=-\\infty`, "une seule borne suffit"), ligne(`${limL(e)}f(x)=${valL(lg)}`, "comparaison")];
  } else if (e.concluant) {
    utiliseC = `Théorème du sandwich ${COURS} : f est coincée entre deux fonctions qui ont la même limite.`;
    lignesC = [ligne(`${limL(e)}g(x)=${limL(e)}h(x)=${e.b}`, "même limite"), ligne(`${limL(e)}f(x)=${e.b}`, "théorème du sandwich")];
  } else {
    utiliseC = `Le théorème du sandwich ${COURS} demande deux bornes de même limite.`;
    lignesC = [ligne(`${valL(lg)}\\neq ${valL(lh)}`, "les deux limites sont différentes")];
  }
  const x0 = e.sens === 0 ? e.a + 0.001 : e.sens * 1000;
  const v = evaluerF(e, x0);
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t(utiliseC)]),
    calcul("c", lignesC),
    resultat("c", reponse(e, "conclusion")),
    ...(e.variante === "comparaison" || e.concluant ? [verification("c", [t("Contrôle à la calculatrice (mode radian) : "), f(`f(${nbL(x0, 3)})\\approx ${nbL(v, Math.abs(v) > 100 ? 0 : 4)}`), t(".")])] : [verification("c", [t("En fait, f n'a pas de limite : près de " + (e.sens === 0 ? "a" : "l'infini") + ", " + nomTrig(e) + " prend une infinité de fois les valeurs −1 et 1. Mais ce n'est pas le sandwich qui le montre.")])]),
    piege("c", [t(e.concluant ? `Conclure que f n'a pas de limite parce que ${nomTrig(e)} oscille.` : "Conclure une limite alors que les bornes ont des limites différentes.")]),
  ];
  void domaineL;
  return [...etapeA, ...etapeB, ...etapeC];
}
