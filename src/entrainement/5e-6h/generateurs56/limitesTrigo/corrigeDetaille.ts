import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceCotes, ExerciceInfini, ExerciceQuotient, ExerciceTrigoLim, ExerciceUnMoinsCos } from "./index";
import { valeurFonction } from "./index";
import { COURS_11, denominateurL, fonctionL, limL, limiteL, numerateurL, pointL, refL, reponse, trigL } from "./format";
import { fr56, latexF, sousL } from "../communLimitesCalcul/outils";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen73` (cours, point 11), une lettre par écran.
 */

const t = texte;
const f = latex;
type E = ExerciceTrigoLim;

const REMARQUABLE = [t(`Limite remarquable ${COURS_11} : `), f("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1"), t(" (angles en radians).")];
const ax = (a: number) => (a === 1 ? "x" : `${a}x`);

function verif0(e: E, lettre: string): EtapeCorrection {
  const x0 = 0.001;
  return verification(lettre, [t("Contrôle à la calculatrice (mode Radian) : "), f(`f(0{,}001)\\approx ${nbL(valeurFonction(e, x0), 4)}`), t(".")]);
}

function corrigeQuotient(e: ExerciceQuotient): EtapeCorrection[] {
  const c = latexF(e.limite);
  const lignesA: LigneCalcul[] = [];
  if (e.forme === "sinSurX") lignesA.push(ligne(`f(x)=\\dfrac{${e.k === 1 ? "" : e.k}${trigL("sin", e.a)}}{${ax(e.b)}}=\\dfrac{${e.k * e.a}}{${e.b}}\\cdot${refL(e.a)}`, [t("on multiplie et on divise par "), f(`${e.a}`)]));
  else if (e.forme === "tanSurX") {
    lignesA.push(ligne(`f(x)=\\dfrac{${trigL("sin", e.a)}}{${ax(e.b)}\\,${trigL("cos", e.a)}}`, [f("\\tan=\\dfrac{\\sin}{\\cos}")]));
    lignesA.push(ligne(`=\\dfrac{${e.a}}{${e.b}}\\cdot${refL(e.a)}\\cdot\\dfrac{1}{${trigL("cos", e.a)}}`, [t("on multiplie et on divise par "), f(`${e.a}`)]));
  } else {
    lignesA.push(ligne(`f(x)=${refL(e.a)}\\cdot\\dfrac{${ax(e.b)}}{${trigL("sin", e.b)}}\\cdot\\dfrac{${ax(e.a)}}{${ax(e.b)}}`, "on fait apparaître deux quotients remarquables"));
    lignesA.push(ligne(`=\\dfrac{${e.a}}{${e.b}}\\cdot${refL(e.a)}\\cdot\\dfrac{${ax(e.b)}}{${trigL("sin", e.b)}}`, [t("on simplifie par "), f("x")]));
  }
  const autres =
    e.forme === "tanSurX" ? `\\lim\\limits_{x\\to 0}\\dfrac{1}{${trigL("cos", e.a)}}=\\dfrac{1}{\\cos 0}=1` : e.forme === "sinSurSin" ? `\\lim\\limits_{x\\to 0}\\dfrac{${ax(e.b)}}{${trigL("sin", e.b)}}=1` : "";
  const brut = latexF(fr56(e.k * e.a, e.b)) === `\\dfrac{${e.k * e.a}}{${e.b}}` ? "" : `=${c}`;
  return [
    utilise("a", REMARQUABLE),
    calcul("a", lignesA),
    resultat("a", reponse(e, "reecrire")),
    piege("a", [t("Écrire "), f(`\\sin(${e.a}x)=${e.a}\\sin x`), t(" : c'est faux.")]),
    utilise("b", [t("Avec "), f(`u=${ax(e.a)}`), t(" : quand "), f("x\\to 0"), t(", "), f("u\\to 0"), t(".")]),
    calcul("b", [ligne(`\\lim\\limits_{x\\to 0}${refL(e.a)}=\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1`, "limite remarquable")]),
    resultat("b", reponse(e, "limiteRef")),
    piege("b", [t("Remplacer "), f("x"), t(" par 0 : on obtient « 0 ⁄ 0 », qui n'est pas un nombre.")]),
    utilise("c", [t("La limite d'un produit est le produit des limites.")]),
    calcul("c", [
      ...(autres ? [ligne(autres, e.forme === "tanSurX" ? "l'autre facteur tend vers 1" : "inverse de la limite remarquable")] : []),
      ligne(`${limL(e)}=\\dfrac{${e.k * e.a}}{${e.b}}\\cdot 1${e.forme === "sinSurX" ? "" : "\\cdot 1"}${brut}`, "produit des limites"),
    ]),
    resultat("c", reponse(e, "conclure")),
    verif0(e, "c"),
    piege("c", [t("Calculer avec la calculatrice en degrés : la limite remarquable n'est vraie qu'en radians.")]),
  ];
}

function corrigeUnMoinsCos(e: ExerciceUnMoinsCos): EtapeCorrection[] {
  const cos = trigL("cos", e.a);
  const sin2 = e.a === 1 ? "\\sin^{2}x" : `\\sin^{2}(${e.a}x)`;
  const den = e.forme === "surX" ? ax(e.b) : e.forme === "surX2" ? `${e.b === 1 ? "" : e.b}x^{2}` : trigL("sin", e.b);
  const lignesC: LigneCalcul[] = [ligne(`f(x)=\\dfrac{${sin2}}{${den}\\left(1+${cos}\\right)}`, [t("on multiplie par "), f(`1+${cos}`), t(" en haut et en bas")])];
  const coef = latexF(fr56(e.a * e.a, e.b));
  const coefPre = coef === "1" ? "" : `${coef}\\cdot`;
  const coefX = `${coef === "1" ? "" : coef}x`;
  if (e.forme === "surX2") {
    lignesC.push(ligne(`=${coefPre}\\left(${refL(e.a)}\\right)^{2}\\cdot\\dfrac{1}{1+${cos}}`, [t("on fait apparaître "), f(refL(e.a))]));
    lignesC.push(ligne(`${limL(e)}=${coefPre}1^{2}\\cdot\\dfrac{1}{2}=${latexF(e.limite)}`, "produit des limites"));
  } else if (e.forme === "surX") {
    lignesC.push(ligne(`=${coefX}\\cdot\\left(${refL(e.a)}\\right)^{2}\\cdot\\dfrac{1}{1+${cos}}`, [t("on fait apparaître "), f(refL(e.a))]));
    lignesC.push(ligne(`${limL(e)}=0\\cdot 1^{2}\\cdot\\dfrac{1}{2}=0`, [t("le facteur "), f(coefX), t(" tend vers 0")]));
  } else {
    lignesC.push(ligne(`=\\dfrac{${trigL("sin", e.a)}}{${trigL("sin", e.b)}}\\cdot\\dfrac{${trigL("sin", e.a)}}{1+${cos}}`, "on sépare en deux facteurs"));
    lignesC.push(ligne(`\\lim\\limits_{x\\to 0}\\dfrac{${trigL("sin", e.a)}}{${trigL("sin", e.b)}}=\\dfrac{${e.a}}{${e.b}}`, "limite remarquable deux fois"));
    lignesC.push(ligne(`${limL(e)}=\\dfrac{${e.a}}{${e.b}}\\cdot\\dfrac{0}{2}=0`, [f(`${trigL("sin", e.a)}\\to 0`)]));
  }
  return [
    utilise("a", [t("Produit remarquable "), f("(1-c)(1+c)=1-c^{2}"), t(" et relation fondamentale "), f("\\cos^{2}\\theta+\\sin^{2}\\theta=1"), t(".")]),
    calcul("a", [ligne(`\\left(1-${cos}\\right)\\left(1+${cos}\\right)=1-${e.a === 1 ? "\\cos^{2}x" : `\\cos^{2}(${e.a}x)`}=${sin2}`, "produit remarquable, puis relation fondamentale")]),
    resultat("a", reponse(e, "conjugue")),
    piege("a", [t("Écrire "), f("1-\\cos^{2}=\\cos^{2}"), t(" : c'est "), f("\\sin^{2}"), t(".")]),
    utilise("b", [t("On remplace "), f("x"), t(" par 0 : "), f("\\cos 0=1"), t(".")]),
    calcul("b", [ligne(`\\lim\\limits_{x\\to 0}\\left(1+${cos}\\right)=1+\\cos 0=2`, "on remplace x par 0")]),
    resultat("b", reponse(e, "facteur")),
    piege("b", [t("Oublier ce facteur dans la conclusion : il donne le "), f("\\dfrac{1}{2}"), t(".")]),
    utilise("c", REMARQUABLE),
    calcul("c", lignesC),
    resultat("c", reponse(e, "conclure")),
    verif0(e, "c"),
    piege("c", [t("Conclure « forme 0 ⁄ 0 donc pas de limite » : la forme indéterminée se lève par l'expression conjuguée.")]),
  ];
}

function corrigeCotes(e: ExerciceCotes): EtapeCorrection[] {
  const a = pointL(e);
  const den = denominateurL(e);
  const sg = e.signeGauche > 0 ? "+" : "-";
  const sd = e.signeDroite > 0 ? "+" : "-";
  const num = e.limNum.l;
  const sens = e.signeDroite > 0 ? "croissante" : "décroissante";
  const nomFn = e.forme === "inverseSin" ? "sinus" : e.forme === "tanPlusUn" ? "tangente" : "cosinus";
  const lignesA: LigneCalcul[] =
    e.forme === "tangente"
      ? [ligne(`f(x)=\\dfrac{${numerateurL(e).replace(/^\\left\(|\\right\)$/g, "")}}{\\cos x}`, [f("\\tan=\\dfrac{\\sin}{\\cos}")]), ligne(`\\lim\\limits_{x\\to ${sousL(a)}}${numerateurL(e)}=${num}`, [t("car "), f(`\\sin\\left(${a}\\right)=${e.limNum.v / e.k}`)])]
      : e.forme === "tanPlusUn"
        ? [ligne(`\\lim\\limits_{x\\to ${sousL(a)}}${numerateurL(e)}=${e.k}\\cdot\\left(${a}\\right)=${num}`, "on remplace x")]
        : [ligne(`\\lim\\limits_{x\\to ${sousL(a)}}${numerateurL(e)}=${num}`, "le numérateur est constant")];
  return [
    utilise("a", [t("Le numérateur est défini en "), f(a), t(" : on remplace "), f("x"), t(" par "), f(a), t(".")]),
    calcul("a", lignesA),
    resultat("a", reponse(e, "numerateur")),
    piege("a", [t("Oublier le signe ou le "), f("\\pi"), t(" de la valeur.")]),
    utilise("b", [t(`La fonction ${nomFn} est ${sens} près de `), f(a), t(" et s'y annule : elle change de signe.")]),
    calcul("b", [
      ligne(`\\lim\\limits_{x\\to ${sousL(a)}}\\left(${den}\\right)=0`, e.forme === "tanPlusUn" ? [f(`\\tan\\left(${a}\\right)=-1`)] : "valeur sur le cercle trigonométrique"),
      ligne(`${den}=0^{${sg}}`, [t("juste à gauche de "), f(a)]),
      ligne(`${den}=0^{${sd}}`, [t("juste à droite de "), f(a)]),
    ]),
    resultat("b", reponse(e, "signes")),
    piege("b", [t("Croire que le dénominateur a le même signe des deux côtés.")]),
    utilise("c", [t("Forme « nombre non nul ⁄ 0 » : la limite est infinie ; on applique la règle des signes de chaque côté.")]),
    calcul("c", [
      ligne(`${limL(e, "f(x)", "^{-}")}=\\dfrac{${num}}{0^{${sg}}}=${e.limGauche.l}`, "à gauche"),
      ligne(`${limL(e, "f(x)", "^{+}")}=\\dfrac{${num}}{0^{${sd}}}=${e.limDroite.l}`, "à droite"),
    ]),
    resultat("c", reponse(e, "limites")),
    verification("c", [t("La droite d'équation "), f(`x=${a}`), t(" est une asymptote verticale de la courbe de "), f("f"), t(".")]),
    piege("c", [t("Écrire une seule limite en "), f(a), t(" : elle n'existe pas, les deux côtés diffèrent.")]),
  ];
}

function corrigeInfini(e: ExerciceInfini): EtapeCorrection[] {
  const pt = pointL(e);
  const usage: Record<string, string> = {
    sandwich: "théorème du sandwich (cours, point 6)",
    composee: "théorème de la limite d'une fonction composée (cours, point 7)",
    comparaison: "théorème de comparaison (cours, point 6)",
  };
  const outil = e.forme === "cosInverse" || e.forme === "sinInverse" ? "composee" : e.forme === "xPlusSin" ? "comparaison" : "sandwich";
  const bx = ax(e.b);
  let lignes: LigneCalcul[];
  if (e.forme === "sinSurX")
    lignes = [
      ligne(`-1\\leqslant ${trigL("sin", e.a)}\\leqslant 1`, "le sinus est borné"),
      ligne(`-\\dfrac{${e.k}}{${bx}}\\leqslant f(x)\\leqslant\\dfrac{${e.k}}{${bx}}`, [t("on multiplie par "), f(`\\dfrac{${e.k}}{${bx}}`), t(e.sens > 0 ? ", positif pour x > 0" : " (pour x < 0, les bornes s'échangent)")]),
      ligne(`${limL(e, `\\dfrac{${e.k}}{${bx}}`)}=0`, "les deux bornes tendent vers 0"),
    ];
  else if (e.forme === "affinePlusCos")
    lignes = [
      ligne(`f(x)=${latexF(fr56(e.a, e.b))}+\\dfrac{\\cos x}{${bx}}`, "on sépare la fraction"),
      ligne(`\\left|\\dfrac{\\cos x}{${bx}}\\right|\\leqslant\\dfrac{1}{|${bx}|}`, "le cosinus est borné"),
      ligne(`${limL(e, `\\dfrac{\\cos x}{${bx}}`)}=0`, "sandwich"),
    ];
  else if (e.forme === "xPlusSin")
    lignes = e.sens > 0 ? [ligne(`f(x)\\geqslant x-${e.k}`, [t("car "), f(`${e.k === 1 ? "" : e.k}\\sin x\\geqslant -${e.k}`)]), ligne(`\\lim\\limits_{x\\to+\\infty}(x-${e.k})=+\\infty`, "la minorante tend vers +∞")] : [ligne(`f(x)\\leqslant x+${e.k}`, [t("car "), f(`${e.k === 1 ? "" : e.k}\\sin x\\leqslant ${e.k}`)]), ligne(`\\lim\\limits_{x\\to-\\infty}(x+${e.k})=-\\infty`, "la majorante tend vers −∞")];
  else lignes = [ligne(`${limL(e, `\\dfrac{${e.a}}{x}`)}=0`, "fonction intérieure"), ligne(`\\lim\\limits_{u\\to 0}\\${e.forme === "cosInverse" ? "cos" : "sin"} u=\\${e.forme === "cosInverse" ? "cos" : "sin"} 0=${e.limite.l}`, "fonction extérieure")];
  lignes.push(ligne(`${limL(e)}=${limiteL(e)}`, "conclusion"));
  return [
    utilise("a", [t("Le sinus et le cosinus n'ont pas de limite en l'infini mais restent entre −1 et 1 ; selon la forme, on encadre, on compare ou on compose.")]),
    calcul("a", [ligne(`f(x)=${fonctionL(e)}`, [t("outil : "), t(usage[outil])])]),
    resultat("a", reponse(e, "methode")),
    piege("a", [t("Utiliser "), f("\\dfrac{\\sin u}{u}\\to 1"), t(" en l'infini : elle ne vaut qu'en 0.")]),
    utilise("b", [t(`On applique le ${usage[outil]}.`)]),
    calcul("b", lignes),
    resultat("b", reponse(e, "conclure")),
    piege("b", e.forme === "sinSurX" ? [t("Répondre "), f(latexF(fr56(e.k * e.a, e.b))), t(" comme en 0 : en "), f(pt), t(", la limite vaut 0.")] : [t("Conclure « pas de limite » parce que le sinus ou le cosinus oscille.")]),
  ];
}

export function correctionDetailleeTrigoLim(e: E): EtapeCorrection[] {
  switch (e.variante) {
    case "quotient":
      return corrigeQuotient(e);
    case "unMoinsCos":
      return corrigeUnMoinsCos(e);
    case "cotes":
      return corrigeCotes(e);
    case "infini":
      return corrigeInfini(e);
  }
}
