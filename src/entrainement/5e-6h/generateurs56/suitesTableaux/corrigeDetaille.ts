import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { nbL } from "../../commun56/lecture56";
import type { ExerciceST } from "./index";
import { evaluer, imageReel, imageSuite, limites } from "./index";
import { arrondiL, COURS, puissanceL, reponse, valL, verdictAsymptote, xImageL, xReelL } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen67` (cours, point 3), une lettre par écran. En un réel :
 * a) l'image manquante (substitution) ; b), c) la tendance des images de chaque côté, confirmée par la forme
 * de f (« k sur 0⁺ », simplification, morceaux) ; d) comparaison des deux côtés. À l'infini : mêmes étapes
 * avec ±10ⁿ, puis les asymptotes horizontales. Deux suites : le cosinus calculé sur chaque suite, puis la
 * conclusion « pas de limite ».
 */

const t = texte;

const xMoinsA = (a: number) => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
const par = (s: string) => (s.startsWith("-") ? `(${s})` : s);

function lignesImage(e: ExerciceST) {
  const x = xImageL(e);
  const v = e.variante === "reel" ? imageReel(e, -1, 3) : evaluer(e, 1000);
  const { a, p, q, r } = e;
  switch (e.famille) {
    case "memeSigne": {
      const num = p * (a - 0.001) + q;
      return [ligne(`f(${x})=\\dfrac{${p}\\cdot ${par(x)}${q < 0 ? "" : "+"}${q}}{(${x}${a < 0 ? "+" + -a : a > 0 ? "-" + a : ""})^2}=\\dfrac{${nbL(num, 3)}}{0{,}000\\,001}=${nbL(v, 3)}`, "calculatrice")];
    }
    case "signesOpposes": {
      const num = p * (a - 0.001) + q;
      return [ligne(`f(${x})=\\dfrac{${p}\\cdot ${par(x)}${q < 0 ? "" : "+"}${q}}{${x}${a < 0 ? "+" + -a : a > 0 ? "-" + a : ""}}=\\dfrac{${nbL(num, 3)}}{-0{,}001}=${nbL(v, 3)}`, "calculatrice")];
    }
    case "pointVide":
      return [ligne(`f(x)=\\dfrac{(${xMoinsA(a)})(x${p < 0 ? "" : "+"}${p})}{${xMoinsA(a)}}=x${p < 0 ? "" : "+"}${p}`, "on factorise, pour x ≠ " + `${a}`.replace("-", "−")), ligne(`f(${x})=${x}${p < 0 ? "" : "+"}${p}=${nbL(v, 3)}`, "on remplace x")];
    case "saut":
      return [ligne(`f(${x})=${x}${p < 0 ? "" : "+"}${p}=${nbL(v, 3)}`, "x est plus petit que " + `${a}`.replace("-", "−") + " : premier morceau")];
    default:
      return [ligne(`f(1\\,000)=\\dfrac{${e.famille === "infini" ? `1\\,000^2${q < 0 ? "" : "+"}${q}` : `${p}\\cdot 1\\,000${q < 0 ? "" : "+"}${q}`}}{${e.famille === "zero" ? "1\\,000^2" : "1\\,000"}+${e.famille === "egal" || e.famille === "infini" ? par(String(r)) : r}}\\approx ${arrondiL(v)}`, "calculatrice, quatre décimales")];
  }
}

/** Forme de f qui confirme la limite (côté s = −1 gauche, +1 droite). */
function lignesForme(e: ExerciceST, s: -1 | 1) {
  const { a, p, q } = e;
  const L = `\\lim\\limits_{x\\to ${a}^${s < 0 ? "-" : "+"}}`;
  const lim = limites(e)[s < 0 ? 0 : 1];
  switch (e.famille) {
    case "memeSigne":
      return [ligne(`${L}f(x)=\\dfrac{${p * a + q}}{0^+}=${valL(lim)}`, "un carré est positif")];
    case "signesOpposes":
      return [ligne(`${L}f(x)=\\dfrac{${p * a + q}}{0^${s < 0 ? "-" : "+"}}=${valL(lim)}`, s < 0 ? "x − a est négatif à gauche" : "x − a est positif à droite")];
    case "pointVide":
      return [ligne(`${L}f(x)=${L}(x${p < 0 ? "" : "+"}${p})=${valL(lim)}`, "on simplifie, puis on remplace")];
    case "saut":
      return [ligne(`${L}f(x)=${L}(x${(s < 0 ? p : q) < 0 ? "" : "+"}${s < 0 ? p : q})=${valL(lim)}`, s < 0 ? "morceau de gauche" : "morceau de droite")];
    default:
      return [];
  }
}

function corrigeReel(e: ExerciceST): EtapeCorrection[] {
  const [lg, ld] = limites(e);
  const imagesG = [1, 2, 3].map((n) => ligne(`f(${xReelL(e, -1, n)})=${nbL(imageReel(e, -1, n), n)}`, n === 1 ? "lecture du tableau" : n === 3 ? "image calculée à l'étape a" : "plus près de " + `${e.a}`.replace("-", "−")));
  const imagesD = [3, 2, 1].map((n) => ligne(`f(${xReelL(e, 1, n)})=${nbL(imageReel(e, 1, n), n)}`, n === 1 ? "lecture du tableau" : "plus près de " + `${e.a}`.replace("-", "−")));
  return [
    utilise("a", [t(e.famille === "saut" ? "On remplace x dans le morceau qui correspond à x < a." : "On remplace x par ce nombre dans l'expression de f.")]),
    calcul("a", lignesImage(e)),
    resultat("a", reponse(e, "image")),
    piege("a", [t("Oublier les parenthèses autour du nombre négatif, ou autour du dénominateur, à la calculatrice.")]),
    utilise("b", [t(`On lit les images quand x s'approche de a par la gauche ${COURS}, puis on le confirme avec la forme de f.`)]),
    calcul("b", [...imagesG, ...lignesForme(e, -1)]),
    resultat("b", reponse(e, "gauche")),
    piege("b", [t("Mélanger les deux côtés : à gauche, x est plus petit que a.")]),
    utilise("c", [t("Même méthode à droite : x s'approche de a en restant plus grand.")]),
    calcul("c", [...imagesD.reverse(), ...lignesForme(e, 1)]),
    resultat("c", reponse(e, "droite")),
    piege("c", [t("Croire que la limite à droite est forcément la même qu'à gauche.")]),
    utilise("d", [t(`La limite en a existe exactement quand les limites à gauche et à droite sont égales ${COURS}.`)]),
    calcul("d", [ligne(`${valL(lg)}${e.existe ? "=" : "\\neq"}${valL(ld)}`, e.existe ? "les deux côtés donnent la même limite" : "les deux côtés diffèrent")]),
    resultat("d", reponse(e, "existe")),
    piege("d", [t(e.existe ? "Croire qu'une limite infinie « n'existe pas » : ici, elle vaut l'infini des deux côtés." : "Conclure avec un seul côté du tableau.")]),
  ];
}

function corrigeInfini(e: ExerciceST): EtapeCorrection[] {
  const [lp, lm] = limites(e);
  const v = verdictAsymptote(e);
  const imagesP = [10, 100].map((x) => `f(${x})\\approx ${arrondiL(evaluer(e, x))}`).join(",\\ ");
  const imagesM = [-10, -100, -1000].map((x) => `f(${puissanceL(x)})\\approx ${arrondiL(evaluer(e, x))}`).join(",\\ ");
  return [
    utilise("a", [t("On remplace x par 1 000 dans l'expression de f, puis on arrondit à quatre décimales.")]),
    calcul("a", lignesImage(e)),
    resultat("a", reponse(e, "image")),
    piege("a", [t("Arrondir trop tôt, ou trop court.")]),
    utilise("b", [t(`On lit les images pour x = 10, 100, 1 000 ${COURS}.`)]),
    calcul("b", [ligne(`${imagesP},\\ f(1\\,000)\\approx ${arrondiL(evaluer(e, 1000))}`, "x de plus en plus grand"), ligne(`\\lim\\limits_{x\\to +\\infty}f(x)=${valL(lp)}`, e.famille === "infini" ? "les images grandissent sans fin" : "les images se stabilisent")]),
    resultat("b", reponse(e, "plusInfini")),
    piege("b", [t("Prendre la dernière image du tableau pour la limite.")]),
    utilise("c", [t("Même lecture pour x = −10, −100, −1 000.")]),
    calcul("c", [ligne(imagesM, "x de plus en plus négatif"), ligne(`\\lim\\limits_{x\\to -\\infty}f(x)=${valL(lm)}`, e.famille === "absolu" ? "pour x < 0, |x| = −x" : "lecture du tableau")]),
    resultat("c", reponse(e, "moinsInfini")),
    piege("c", [t("Recopier la limite en +∞ sans regarder l'autre côté.")]),
    utilise("d", [t("Une limite finie b, d'un côté, donne l'asymptote horizontale y = b de ce côté.")]),
    calcul("d", [ligne(v === "aucune" ? `\\lim\\limits_{x\\to\\pm\\infty}f(x)=\\pm\\infty` : `${valL(lp)}${v === "une" ? "=" : "\\neq"}${valL(lm)}`, v === "une" ? "même limite finie des deux côtés" : v === "deux" ? "deux limites finies différentes" : "pas de limite finie")]),
    resultat("d", reponse(e, "asymptote")),
    piege("d", [t("Croire qu'une courbe a toujours la même asymptote horizontale des deux côtés.")]),
  ];
}

function corrigeSuites(e: ExerciceST): EtapeCorrection[] {
  const [l1, l2] = limites(e);
  const reste = e.q === 0 ? "" : `${e.q < 0 ? "-" : "+"}${Math.abs(e.q) === 1 ? "" : Math.abs(e.q)}`;
  return [
    utilise("a", [t("Pour x = 10⁻ⁿ, le quotient π sur x vaut 10ⁿπ : un multiple pair de π, dont le cosinus vaut 1.")]),
    calcul("a", [ligne("\\cos\\left(\\dfrac{\\pi}{10^{-n}}\\right)=\\cos\\left(10^n\\pi\\right)=1", "10ⁿ est pair"), ligne(`f(x_n)=${e.p}${reste ? `${reste}\\cdot 10^{-n}` : ""}+1`, "on remplace"), ligne(`\\lim f(x_n)=${valL(l1)}`, e.q === 0 ? "les images sont constantes" : "le terme en 10⁻ⁿ tend vers 0")]),
    resultat("a", reponse(e, "suite1")),
    piege("a", [t("Calculer le cosinus en degrés : la calculatrice doit être en mode radian.")]),
    utilise("b", [t("Pour y = 3·10⁻ⁿ, le quotient π sur y vaut 10ⁿπ sur 3. Comme 10ⁿ = 6k + 4, on se ramène à 4π sur 3.")]),
    calcul("b", [ligne("\\cos\\left(\\dfrac{10^n\\pi}{3}\\right)=\\cos\\left(2k\\pi+\\dfrac{4\\pi}{3}\\right)=-\\dfrac{1}{2}", "10ⁿ = 6k + 4"), ligne(`f(y_n)=${e.p}${reste ? `${reste}\\cdot 3\\cdot 10^{-n}` : ""}-\\dfrac{1}{2}`, "on remplace"), ligne(`\\lim f(y_n)=${valL(l2)}`, "lecture du tableau, confirmée")]),
    resultat("b", reponse(e, "suite2")),
    piege("b", [t("Croire que deux suites qui tendent vers 0 donnent forcément le même résultat.")]),
    utilise("c", [t(`Si la limite en 0 existait, toutes les suites qui tendent vers 0 donneraient la même limite des images ${COURS}.`)]),
    calcul("c", [ligne(`${valL(l1)}\\neq ${valL(l2)}`, "deux suites, deux résultats")]),
    resultat("c", reponse(e, "existe")),
    piege("c", [t("Conclure avec une seule suite : un tableau ne prouve pas qu'une limite existe.")]),
  ];
}

export function correctionDetailleeST(e: ExerciceST): EtapeCorrection[] {
  if (e.variante === "reel") return corrigeReel(e);
  if (e.variante === "infini") return corrigeInfini(e);
  return corrigeSuites(e);
}

export { imageSuite };
