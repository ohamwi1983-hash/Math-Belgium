import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { nbL, pgcd, piBrutL, piL, qL } from "../communTrigo56/outilsTrigo56";
import type { ExerciceDR, ExerciceMemeAngle, ExercicePrincipale } from "./index";
import { valeurA, valeurB } from "./index";
import { alphaL, COURS, degL, radiansL, reponse, toursL, xL } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen43` (cours, point 5), une lettre par écran.
 * Conversions : a) facteur (proportionnalité 180° ↔ π rad) ; b) calcul, fraction simplifiée ou
 * arrondi. Mesure principale : a) nombre de tours k ; b) α = x − k·2π ; c) quadrant. Même angle :
 * a) b − a ; b) quotient par 2π ; c) conclusion.
 */

const t = texte;
const f = latex;

function corrigeConversion(e: ExerciceDR): EtapeCorrection[] {
  if (e.variante !== "versRadians" && e.variante !== "versDegres") return [];
  const versRad = e.variante === "versRadians";
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`Les mesures en degrés et en radians sont proportionnelles : 180° correspondent à π radians ${COURS}.`)]),
    calcul("a", [versRad ? ligne("1^{\\circ}=\\dfrac{\\pi}{180}\\ \\text{rad}", "on divise par 180") : ligne("1\\ \\text{rad}=\\dfrac{180^{\\circ}}{\\pi}\\approx 57{,}3^{\\circ}", "on divise par π")]),
    resultat("a", reponse(e, "facteur")),
    piege("a", [t("Inverser le facteur : on vérifie avec 180° = π rad.")]),
  ];
  let etapeB: EtapeCorrection[];
  if (e.variante === "versRadians") {
    const d = nbL(e.degres, 2);
    if (e.exact) {
      const g = pgcd(Math.round(e.degres), 180);
      const lignes = [ligne(`${degL(e.degres)}=${d}\\times\\dfrac{\\pi}{180}=${piBrutL(Math.round(e.degres), 180)}`, "on multiplie par π/180")];
      if (g !== 1) lignes.push(ligne(`${piBrutL(Math.round(e.degres), 180)}=${piL(e.radQ)}`, `on simplifie par ${g}`));
      etapeB = [
        utilise("b", [t("On multiplie par π/180, puis on simplifie la fraction par le plus grand diviseur commun.")]),
        calcul("b", lignes),
        resultat("b", reponse(e, "mesure")),
        verification("b", [t("En sens inverse : "), f(`${piL(e.radQ)}\\times\\dfrac{180}{\\pi}=${d}`), t(".")]),
        piege("b", [t("Laisser la fraction non simplifiée, ou oublier le signe d'un angle négatif.")]),
      ];
    } else {
      etapeB = [
        utilise("b", [t("On multiplie par π/180 avec la calculatrice et on arrondit au dix-millième.")]),
        calcul("b", [ligne(`${degL(e.degres)}=${d}\\times\\dfrac{\\pi}{180}\\approx ${radiansL(e)}`, "touche π, quatre décimales")]),
        resultat("b", reponse(e, "mesure")),
        verification("b", [t("Ordre de grandeur : 1 rad ≈ 57,3°, donc "), f(`${d}\\div 57{,}3\\approx ${nbL(e.degres / 57.3, 2)}`), t(".")]),
        piege("b", [t("Arrondir trop tôt la valeur de π (3,14 donne un résultat faux dès la troisième décimale).")]),
      ];
    }
  } else {
    if (e.exact) {
      const r = piL(e.radQ);
      etapeB = [
        utilise("b", [t("On multiplie par 180/π : les π se simplifient.")]),
        calcul("b", [ligne(`${r}\\ \\text{rad}=${qL(e.radQ)}\\times 180^{\\circ}`, "π × 180/π = 180°"), ligne(`${qL(e.radQ)}\\times 180^{\\circ}=${degL(e.degres)}`, "on calcule")]),
        resultat("b", reponse(e, "mesure")),
        verification("b", [t("En sens inverse : "), f(`${nbL(e.degres, 2)}\\times\\dfrac{\\pi}{180}=${r}`), t(".")]),
        piege("b", [t("Remplacer π par 3,14 : la valeur exacte se perd.")]),
      ];
    } else {
      etapeB = [
        utilise("b", [t("On multiplie par 180/π avec la calculatrice et on arrondit au centième.")]),
        calcul("b", [ligne(`${nbL(e.radDec, 3)}\\ \\text{rad}=${nbL(e.radDec, 3)}\\times\\dfrac{180^{\\circ}}{\\pi}\\approx ${nbL(e.degres, 2, true)}^{\\circ}`, "touche π, deux décimales")]),
        resultat("b", reponse(e, "mesure")),
        verification("b", [t("Ordre de grandeur : 1 rad ≈ 57,3°, et "), f(`${nbL(e.radDec, 3)}\\times 57{,}3\\approx ${nbL(e.radDec * 57.3, 1)}`), t(".")]),
        piege("b", [t("Écrire le résultat sans arrondir, ou multiplier par π/180 au lieu de 180/π.")]),
      ];
    }
  }
  return [...etapeA, ...etapeB];
}

function corrigePrincipale(e: ExercicePrincipale): EtapeCorrection[] {
  const x = xL(e);
  const rapport = (e.exact ? (e.xQ.n / e.xQ.d) * Math.PI : e.xDec) / (2 * Math.PI);
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`Toutes les mesures d'un même angle orienté s'écrivent α + k·2π (k entier) ; la mesure principale est celle de ]−π ; π] ${COURS}.`)]),
    calcul("a", [ligne(`\\dfrac{x}{2\\pi}\\approx ${nbL(rapport, 2)}`, "nombre de tours contenus dans x"), ligne(`k=${e.k}`, "l'entier le plus proche")]),
    resultat("a", reponse(e, "tours")),
    piege("a", [t("Se tromper de signe : si x est négatif, on ajoute des tours, et k est négatif.")]),
  ];
  const lignesB = e.exact
    ? [ligne(`\\alpha=${x}${toursL(-e.k)}`, "on retire k tours"), ligne(`\\alpha=${piBrutL(e.xQ.n, e.xQ.d)}${e.k > 0 ? "-" : "+"}${piBrutL(2 * Math.abs(e.k) * e.xQ.d, e.xQ.d)}=${alphaL(e)}`, "même dénominateur")]
    : [ligne(`\\alpha=${x}${toursL(-e.k)}\\approx ${alphaL(e)}`, "calculatrice, quatre décimales")];
  const etapeB: EtapeCorrection[] = [
    utilise("b", [t("On calcule "), f("\\alpha=x-k\\cdot 2\\pi"), t(".")]),
    calcul("b", lignesB),
    resultat("b", reponse(e, "principale")),
    verification("b", [f(`-\\pi<${alphaL(e)}\\leq\\pi`), t(e.exact ? "." : ` (π ≈ 3,1416).`)]),
    piege("b", [t("S'arrêter à une mesure de [0 ; 2π[ : elle ne convient que si elle est inférieure ou égale à π.")]),
  ];
  const signes: Record<number, string> = { 1: "\\cos\\alpha>0,\\ \\sin\\alpha>0", 2: "\\cos\\alpha<0,\\ \\sin\\alpha>0", 3: "\\cos\\alpha<0,\\ \\sin\\alpha<0", 4: "\\cos\\alpha>0,\\ \\sin\\alpha<0" };
  const intervalles: Record<number, string> = { 1: "0<\\alpha<\\dfrac{\\pi}{2}", 2: "\\dfrac{\\pi}{2}<\\alpha<\\pi", 3: "-\\pi<\\alpha<-\\dfrac{\\pi}{2}", 4: "-\\dfrac{\\pi}{2}<\\alpha<0" };
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t("Le point image de x est celui de α : on situe α par rapport à 0, ±π/2 et π.")]),
    calcul("c", [ligne(intervalles[e.quadrant], "position de α"), ligne(signes[e.quadrant], "signes des coordonnées")]),
    resultat("c", reponse(e, "quadrant")),
    piege("c", [t("Placer une mesure négative en haut : les mesures négatives se lisent dans le sens des aiguilles d'une montre.")]),
  ];
  return [...etapeA, ...etapeB, ...etapeC];
}

function corrigeMeme(e: ExerciceMemeAngle): EtapeCorrection[] {
  const na = e.na < 0 ? `(${e.na})` : `${e.na}`;
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t("Les deux mesures ont le même dénominateur : on soustrait les numérateurs.")]),
    calcul("a", [ligne(`b-a=${piBrutL(e.nb, e.den)}-${e.na < 0 ? `\\left(${piBrutL(e.na, e.den)}\\right)` : piBrutL(e.na, e.den)}=\\dfrac{(${e.nb}-${na})\\pi}{${e.den}}`, "même dénominateur"), ligne(`b-a=${piBrutL(e.nb - e.na, e.den)}${e.diffQ.d === e.den ? "" : `=${piL(e.diffQ)}`}`, e.diffQ.d === e.den ? "on calcule" : "on simplifie")]),
    resultat("a", reponse(e, "difference")),
    piege("a", [t("Calculer a − b : le signe changerait, mais pas la conclusion.")]),
  ];
  const etapeB: EtapeCorrection[] = [
    utilise("b", [t("Un tour complet mesure 2π : on divise la différence par 2π.")]),
    calcul("b", [ligne(`\\dfrac{b-a}{2\\pi}=\\dfrac{${piL(e.diffQ)}}{2\\pi}=${qL(e.quotientQ)}`, "on divise le coefficient de π par 2")]),
    resultat("b", reponse(e, "quotient")),
    piege("b", [t("Diviser par π seulement : un demi-tour n'est pas un tour.")]),
  ];
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t(`Deux réels mesurent le même angle orienté exactement quand leur différence est un multiple entier de 2π ${COURS}.`)]),
    calcul("c", [e.oui ? ligne(`b-a=${e.quotientQ.n}\\cdot 2\\pi`, "multiple entier de 2π") : ligne(`${qL(e.quotientQ)}\\notin\\mathbb{Z}`, "pas un nombre entier de tours")]),
    resultat("c", reponse(e, "verdict")),
    verification("c", [t("Valeurs approchées : "), f(`a\\approx ${nbL(valeurA(e), 3)}`), t(" et "), f(`b\\approx ${nbL(valeurB(e), 3)}`), t(e.oui ? " ; leur écart est un multiple de 2π ≈ 6,283." : " ; leur écart n'est pas un multiple de 2π ≈ 6,283.")]),
    piege("c", [t("Conclure « même angle » pour une différence de π : les deux points sont alors diamétralement opposés.")]),
  ];
  return [...etapeA, ...etapeB, ...etapeC];
}

export function correctionDetailleeDR(e: ExerciceDR): EtapeCorrection[] {
  switch (e.variante) {
    case "versRadians":
    case "versDegres":
      return corrigeConversion(e);
    case "principale":
      return corrigePrincipale(e);
    case "memeAngle":
      return corrigeMeme(e);
  }
}

