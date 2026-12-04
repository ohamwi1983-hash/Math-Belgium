import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { limL } from "../communRbarre56";
import { monomeL, moinsL, plusL, polyL } from "../communRbarre56/ecriture";
import { nbL } from "../../commun56/lecture56";
import type { ExerciceOperation, ExerciceOR, ExerciceTechnique } from "./index";
import { evaluerTechnique } from "./index";
import { avecCours, COURS, exemplesFI, expressionL, FORMES_L, limitesExemples, limOperationL, limTechL, morceauxL, NOMS_TECHNIQUES, regle, reponse, substitueL, transformeeL } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen70` (cours, point 7), une lettre par écran.
 * Opérations : a) forme obtenue en remplaçant par les limites ; b) règle du tableau, ou deux exemples qui
 * montrent qu'une forme indéterminée ne donne pas de réponse toute faite. Technique : a) limite de chaque
 * morceau ; b) transformation ; c) calcul de la limite, contrôle numérique.
 */

const t = texte;
const f = latex;

function corrigeOperation(e: ExerciceOperation): EtapeCorrection[] {
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`On remplace chaque fonction par sa limite. On regarde si la forme obtenue est une des quatre formes indéterminées du cours ${COURS}.`)]),
    calcul("a", [ligne(`${limOperationL(e)}=${substitueL(e)}`, "on remplace par les limites")]),
    resultat("a", reponse(e, "nature")),
    piege("a", e.resultat.fi ? [t("Croire que « ∞ − ∞ » vaut 0, ou que « ∞ sur ∞ » vaut 1.")] : [t("Croire indéterminé un cas du tableau : seules les quatre formes du cours le sont.")]),
  ];
  let etapeB: EtapeCorrection[];
  if (e.resultat.fi) {
    const ex = exemplesFI(e.resultat.forme);
    const [l1, l2] = limitesExemples(e.resultat.forme);
    const L = `\\lim\\limits_{x\\to ${ex.point}}`;
    etapeB = [
      utilise("b", [t("Deux exemples qui donnent la même forme n'ont pas la même limite : la forme seule ne permet pas de conclure.")]),
      calcul("b", [ligne(`${L}\\left(${ex.lignes[0][0]}\\right)=${L}${ex.lignes[0][1]}=${l1}`, "premier exemple"), ligne(`${L}\\left(${ex.lignes[1][0]}\\right)=${L}${ex.lignes[1][1]}=${l2}`, "même forme, autre limite")]),
      resultat("b", reponse(e, "resultat")),
      piege("b", [t("Répondre 0, 1 ou « pas de limite » : il faut transformer l'expression pour lever l'indétermination.")]),
    ];
  } else {
    etapeB = [
      utilise("b", [t(avecCours(regle(e)))]),
      calcul("b", [ligne(`${substitueL(e)}=${limL(e.resultat.lim)}`, "règle du tableau")]),
      resultat("b", reponse(e, "resultat")),
      piege("b", [t(e.variante === "somme" ? "Oublier qu'un infini « l'emporte » sur un réel." : "Se tromper de signe : on applique la règle des signes.")]),
    ];
  }
  return [...etapeA, ...etapeB];
}

const fx = (k: number, corps: string) => `${k < 0 ? "-" : "+"}\\frac{${Math.abs(k)}}{${corps}}`;
const inf = (s: number) => (s > 0 ? "+\\infty" : "-\\infty");

function lignesLimite(e: ExerciceTechnique) {
  const c = e.c;
  const L = limTechL(e);
  const res = limL(e.limite);
  switch (e.gabarit) {
    case "differenceCarres":
      return [ligne(`${L}(${plusL(c[0])})=${c[0]}${c[0] < 0 ? "" : "+"}${c[0]}=${res}`, "on remplace x par " + `${c[0]}`.replace("-", "−"))];
    case "deuxFacteurs":
      return [ligne(`${L}\\dfrac{${plusL(c[1])}}{${plusL(c[2])}}=\\dfrac{${c[0] + c[1]}}{${c[0] + c[2]}}=${res}`, "on remplace x, puis on simplifie")];
    case "dominantQuotient":
      return [ligne(`${L}\\dfrac{${c[0]}${fx(c[1], "x")}${fx(c[2], "x^2")}}{${c[3]}${fx(c[4], "x^2")}}=\\dfrac{${c[0]}}{${c[3]}}=${res}`, "les termes en 1 sur x tendent vers 0")];
    case "dominantZero":
      return [
        ligne(`${L}\\left(${c[0]}${fx(c[1], "x")}\\right)=${c[0]}`, "le terme en 1 sur x tend vers 0"),
        ligne(`${L}x\\left(${c[2]}${fx(c[3], "x^2")}\\right)=${inf(c[2] * e.sens)}`, "signe de x et de " + `${c[2]}`.replace("-", "−")),
        ligne(`${L}\\left(${expressionL(e)}\\right)=0`, "un réel divisé par un infini"),
      ];
    case "polynome": {
      const d = c[1] - c[3];
      return [
        ligne(`${L}x^{${c[1]}}=${inf(e.sens ** c[1])}`, c[1] % 2 === 0 ? "puissance paire" : "puissance impaire"),
        ligne(`${L}\\left(${c[0]}${fx(c[2], d === 1 ? "x" : `x^{${d}}`)}\\right)=${c[0]}`, "le terme en 1 sur x tend vers 0"),
        ligne(`${L}\\left(${expressionL(e)}\\right)=${res}`, "règle des signes"),
      ];
    }
    case "conjugueRacine":
      return [ligne(`${L}\\left(\\sqrt{x+${c[0]}}+\\sqrt{x}\\right)=+\\infty`, "somme de deux infinis positifs"), ligne(`${L}\\dfrac{${c[0]}}{\\sqrt{x+${c[0]}}+\\sqrt{x}}=0`, "un réel divisé par un infini")];
    case "conjugueX":
      return [
        ligne(`\\dfrac{${monomeL(c[0], 1)}}{\\sqrt{${polyL([1, c[0], 0])}}+x}=\\dfrac{${c[0]}}{\\sqrt{1${fx(c[0], "x")}}+1}`, "on divise en haut et en bas par x > 0"),
        ligne(`${L}\\dfrac{${c[0]}}{\\sqrt{1${fx(c[0], "x")}}+1}=\\dfrac{${c[0]}}{1+1}=${res}`, "le terme en 1 sur x tend vers 0"),
      ];
    case "zeroFoisInfini":
      return [ligne(`${L}\\dfrac{${c[1]}}{${plusL(c[0])}}=\\dfrac{${c[1]}}{${2 * c[0]}}=${res}`, "on remplace x, puis on simplifie")];
    case "directQuotient":
      return [ligne(`${L}\\left(${expressionL(e)}\\right)=${transformeeL(e)}=${res}`, "on remplace x par " + `${e.a}`.replace("-", "−"))];
    case "directPole":
      return [ligne(`${L}\\dfrac{${c[1]}}{(${moinsL(c[0])})^2}=${res}`, c[1] > 0 ? "réel positif sur 0⁺" : "réel négatif sur 0⁺")];
  }
}

function lignesTransformation(e: ExerciceTechnique) {
  const c = e.c;
  if (e.gabarit === "directQuotient") return [ligne(`${e.a}${c[2] < 0 ? "" : "+"}${c[2]}=${e.a + c[2]}\\neq 0`, "le dénominateur ne s'annule pas en " + `${e.a}`.replace("-", "−"))];
  if (e.gabarit === "directPole") return [ligne(`(${moinsL(c[0])})^2>0\\ \\text{pour}\\ x\\neq ${c[0]}`, "un carré non nul est positif")];
  return [ligne(`${expressionL(e)}=${transformeeL(e)}`, e.technique === "conjugue" ? "on multiplie et on divise par l'expression conjuguée" : e.technique === "dominant" ? "on met le terme de plus haut degré en évidence" : `on factorise et on simplifie (x ≠ ${e.a})`.replace("-", "−"))];
}

const RAISONS = {
  direct: "Pas de forme indéterminée : on remplace directement, en regardant le signe d'un dénominateur qui tend vers 0.",
  factoriser: "En un réel, la forme cache un facteur commun x − a : on factorise, puis on simplifie.",
  dominant: "À l'infini, on met en évidence le terme de plus haut degré.",
  conjugue: "Une différence de racines carrées qui donne « ∞ − ∞ » : on multiplie par l'expression conjuguée.",
};

function corrigeTechnique(e: ExerciceTechnique): EtapeCorrection[] {
  const morceaux = morceauxL(e).split(",\\ \\ ");
  const x0 = e.sens === 0 ? e.a + 0.001 : e.sens * 1000;
  const v = evaluerTechnique(e, x0);
  return [
    utilise("a", [t(`On calcule la limite de chaque morceau, sans rien simplifier. On compare la forme obtenue aux quatre formes indéterminées du cours ${COURS}.`)]),
    calcul("a", morceaux.map((m, i) => ligne(m, i === 0 ? (e.gabarit === "polynome" || e.gabarit.startsWith("conjugue") || e.gabarit === "zeroFoisInfini" ? "premier morceau" : "numérateur") : e.gabarit === "polynome" || e.gabarit.startsWith("conjugue") || e.gabarit === "zeroFoisInfini" ? "second morceau" : "dénominateur"))),
    resultat("a", reponse(e, "forme")),
    piege("a", [t("Simplifier « de tête » avant de regarder la forme : on ne verrait plus l'indétermination.")]),
    utilise("b", [t(RAISONS[e.technique])]),
    calcul("b", lignesTransformation(e)),
    resultat("b", reponse(e, "technique")),
    piege("b", [t(e.technique === "direct" ? "Transformer une expression qui n'en a pas besoin." : "Remplacer directement : on retombe sur la forme indéterminée.")]),
    utilise("c", [t("On calcule la limite de l'expression transformée.")]),
    calcul("c", lignesLimite(e)),
    resultat("c", reponse(e, "limite")),
    verification("c", [t("Contrôle à la calculatrice : "), f(`x=${nbL(x0, 3)}`), t(" donne environ "), f(Number.isFinite(v) && Math.abs(v) < 1e7 ? nbL(v, 4) : nbL(v, 0)), t(".")]),
    piege("c", [t(NOMS_TECHNIQUES[e.technique] === NOMS_TECHNIQUES.dominant ? "Garder les termes constants au lieu des termes de plus haut degré." : "Se tromper de signe en remplaçant x.")]),
  ];
}

export function correctionDetailleeOR(e: ExerciceOR): EtapeCorrection[] {
  return e.variante === "technique" ? corrigeTechnique(e) : corrigeOperation(e);
}

export { FORMES_L };
