import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { ensembleL } from "../../moteur5e/ensemblesReels";
import type { ExerciceDomaines, ExerciceExpressions, ExerciceGraphes, ExerciceOF } from "./index";
import { appelL, COMB_L, COURS, COURS_CE, domL, expressionL, fEn, fExprL, gEn, iExprL, listeEnsL, OP_L, quotientL, reponse, valeurGraphe } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `5gen83` (5e (4h), copie adaptée de `56gen66` ; renvois au point 9
 * du chapitre « Fonctions : rappels et compléments », et au point 2 pour les conditions d'existence), une
 * lettre par écran. Domaines :
 * a) intersection des domaines (moins les zéros de g pour un quotient) ; b) zéros (produit nul, quotient nul,
 * ou ce qu'on sait d'une somme). Expressions : a) expression ; b) conditions d'existence ; c) équation
 * « = 0 » et solutions gardées dans le domaine. Graphes : valeurs lues, puis l'opération.
 */

const t = texte;

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

function corrigeDomaines(e: ExerciceDomaines): EtapeCorrection[] {
  const nom = OP_L[e.op];
  const lo = Math.max(e.a, e.c);
  const hi = Math.min(e.b, e.d);
  const lignesA = [ligne(`\\operatorname{dom} f\\cap\\operatorname{dom} g=[${e.a}\\,;${e.b}]\\cap[${e.c}\\,;${e.d}]=[${lo}\\,;${hi}]`, "intersection des deux domaines")];
  if (e.op === "quotient") {
    const zg = e.zerosG.filter((x) => x >= lo && x <= hi);
    lignesA.push(ligne(`${domL(nom)}=[${lo}\\,;${hi}]${zg.length ? `\\setminus${listeEnsL(zg)}` : ""}=${ensembleL(e.domaine)}`, zg.length ? "on retire les zéros de g" : "g ne s'annule pas dans cette partie"));
  }
  let lignesB;
  let utiliseB: string;
  if (e.op === "produit") {
    utiliseB = "Un produit est nul exactement quand un de ses facteurs est nul.";
    lignesB = [ligne("f(x)\\cdot g(x)=0\\iff f(x)=0\\ \\text{ou}\\ g(x)=0", "produit nul"), ligne(`x\\in${listeEnsL([...new Set([...e.zerosF, ...e.zerosG])].sort((u, v) => u - v))}\\cap ${ensembleL(e.domaine)}=${listeEnsL(e.zeros)}`, "on garde ceux du domaine")];
  } else if (e.op === "quotient") {
    utiliseB = "Un quotient est nul exactement quand le numérateur est nul et le dénominateur ne l'est pas.";
    lignesB = [ligne("\\dfrac{f(x)}{g(x)}=0\\iff f(x)=0\\ \\text{et}\\ g(x)\\neq 0", "quotient nul"), ligne(`\\text{zéros}=${listeEnsL(e.zeros)}`, "zéros de f qui sont dans le domaine de f sur g")];
  } else {
    utiliseB = "Sans les expressions, on sait seulement ce qui se passe aux zéros de f et de g.";
    const zfSeul = e.zerosF.find((x) => !e.zerosG.includes(x) && x >= lo && x <= hi);
    lignesB = [
      ...(e.zeros.length ? [ligne(`f(${e.zeros[0]})+g(${e.zeros[0]})=0+0=0`, "un zéro commun est un zéro de f + g")] : []),
      ...(zfSeul !== undefined ? [ligne(`f(${zfSeul})+g(${zfSeul})=0+g(${zfSeul})\\neq 0`, "g ne s'annule pas là")] : []),
      ligne("f(x)+g(x)=0\\iff f(x)=-g(x)", "possible ailleurs, mais on ne peut pas le savoir"),
    ];
  }
  return [
    utilise("a", [t(e.op === "quotient" ? `f sur g existe là où f et g existent, sauf là où g s'annule ${COURS}.` : `${e.op === "somme" ? "f + g" : "f · g"} existe là où f et g existent toutes les deux ${COURS}.`)]),
    calcul("a", lignesA),
    resultat("a", reponse(e, "domaine")),
    piege("a", [t(e.op === "quotient" ? "Oublier de retirer les zéros de g." : "Prendre la réunion des domaines au lieu de leur intersection.")]),
    utilise("b", [t(utiliseB)]),
    calcul("b", lignesB),
    resultat("b", reponse(e, "zeros")),
    piege("b", [t(e.op === "somme" ? "Croire que les zéros de f + g sont ceux de f et ceux de g." : e.op === "quotient" ? "Garder un zéro de f qui est aussi un zéro de g : le quotient n'y existe pas." : "Garder un zéro qui n'est pas dans le domaine du produit.")]),
  ];
}

function lignesDomaineExpr(e: ExerciceExpressions) {
  switch (e.combinaison) {
    case "fPlusG":
    case "fFoisG":
      return [ligne("x\\neq 0", "g n'existe pas en 0 ; f existe partout")];
    case "fSurH":
      return [ligne("x\\geq 0\\ \\text{et}\\ \\sqrt{x}\\neq 0\\iff x>0", "racine au dénominateur")];
    case "fFoisH":
      return [ligne("x\\geq 0", "la racine existe pour x ≥ 0 ; f existe partout")];
    case "gFoisH":
      return [ligne("x\\neq 0\\ \\text{et}\\ x\\geq 0\\iff x>0", "g et la racine doivent exister")];
    case "iSurF":
      return [ligne(`${fExprL(e)}\\neq 0\\iff x\\neq ${-e.alpha}`, "le dénominateur ne doit pas s'annuler")];
  }
}

function lignesZerosExpr(e: ExerciceExpressions) {
  const a = e.alpha;
  switch (e.combinaison) {
    case "fPlusG": {
      const [r, s] = e.zeros;
      return [ligne(`${expressionL(e).simple}=0\\iff x^2${a > 0 ? "+" : "-"}${Math.abs(a) === 1 ? "" : Math.abs(a)}x${e.k < 0 ? "-" : "+"}${Math.abs(e.k)}=0`, "un quotient est nul quand son numérateur l'est"), ligne(`(x${r > 0 ? "-" : "+"}${Math.abs(r)})(x${s > 0 ? "-" : "+"}${Math.abs(s)})=0\\iff x=${r}\\ \\text{ou}\\ x=${s}`, "on factorise (somme et produit des racines)")];
    }
    case "fFoisG":
      return [ligne(`${expressionL(e).simple}=0\\iff ${fExprL(e)}=0\\iff x=${-a}`, `${-a} est bien dans le domaine`.replace("-", "−"))];
    case "fSurH":
      return [ligne(`\\dfrac{${fExprL(e)}}{\\sqrt{x}}=0\\iff ${fExprL(e)}=0\\iff x=${-a}`, -a > 0 ? "positif : dans le domaine" : "négatif : hors du domaine, on le rejette")];
    case "fFoisH":
      return [ligne(`(${fExprL(e)})\\sqrt{x}=0\\iff x=${-a}\\ \\text{ou}\\ x=0`, "produit nul"), ligne(`x\\in${listeEnsL(e.zeros)}`, -a > 0 ? "les deux sont dans le domaine" : `${-a} est négatif : on le rejette`.replace("-", "−"))];
    case "gFoisH":
      return [ligne(`${expressionL(e).simple}\\neq 0\\ \\text{pour}\\ x>0`, "le numérateur ne s'annule que pour x = 0, hors du domaine")];
    case "iSurF":
      return [ligne(`\\dfrac{${iExprL(e)}}{${fExprL(e)}}=0\\iff x^3=${e.m ** 3}\\iff x=${e.m}`, "racine cubique"), ligne(`${e.m}\\neq ${-a}`, "le zéro est dans le domaine")];
  }
}

function corrigeExpressions(e: ExerciceExpressions): EtapeCorrection[] {
  const nom = COMB_L[e.combinaison];
  const ex = expressionL(e);
  return [
    utilise("a", [t(`On remplace chaque fonction par son expression ${COURS}.`)]),
    calcul("a", [ligne(`${appelL(nom)}=${ex.brute}${ex.brute === ex.simple ? "" : `=${ex.simple}`}`, ex.brute === ex.simple ? "on remplace" : "on remplace, puis on simplifie")]),
    resultat("a", reponse(e, "expression")),
    piege("a", [t("Oublier les parenthèses autour de f(x) dans un produit.")]),
    utilise("b", [t(`La combinaison existe là où chaque fonction utilisée existe ${COURS}. On écrit les conditions d'existence ${COURS_CE} ; pour un quotient, le dénominateur ne doit pas être nul.`)]),
    calcul("b", lignesDomaineExpr(e)),
    resultat("b", reponse(e, "domaine")),
    piege("b", [t(e.combinaison === "fFoisH" ? "Retirer 0 : la racine de 0 existe." : "Oublier une condition : chaque fonction doit exister.")]),
    utilise("c", [t("On résout « expression = 0 », puis on garde seulement les solutions du domaine.")]),
    calcul("c", lignesZerosExpr(e)),
    resultat("c", reponse(e, "zeros")),
    piege("c", [t("Garder une solution qui n'est pas dans le domaine.")]),
  ];
}

function corrigeGraphes(e: ExerciceGraphes): EtapeCorrection[] {
  const etape = (lettre: string, p: "somme" | "produit" | "quotient", x: number, op: string, nomOp: string): EtapeCorrection[] => {
    const fx = fEn(e, x);
    const gx = gEn(e, x);
    const lignes = [ligne(`f(${x})=${fx}\\ \\text{et}\\ g(${x})=${gx}`, "lecture sur le quadrillage")];
    if (p === "quotient" && !e.quotientExiste) lignes.push(ligne(`g(${x})=0`, "on ne peut pas diviser par 0"));
    else if (p === "quotient") lignes.push(ligne(`${appelL("\\dfrac{f}{g}", `${x}`)}=\\dfrac{${fx}}{${gx}}=${quotientL(e)}`, "définition du quotient"));
    else lignes.push(ligne(`${appelL(nomOp, `${x}`)}=${par(fx)}${op}${par(gx)}=${valeurGraphe(e, p)}`, p === "somme" ? "définition de la somme" : "définition du produit"));
    return [
      utilise(lettre, [t(`Par définition ${COURS}, on calcule f(x) et g(x), puis on fait l'opération.`)]),
      calcul(lettre, lignes),
      resultat(lettre, reponse(e, p)),
      piege(lettre, [t(p === "quotient" ? "Diviser par 0, ou calculer g sur f." : "Lire une valeur sur la mauvaise courbe.")]),
    ];
  };
  return [...etape("a", "somme", e.xSomme, "+", "f+g"), ...etape("b", "produit", e.xProduit, "\\cdot ", "f\\cdot g"), ...etape("c", "quotient", e.xQuotient, "", "")];
}

export function correctionDetailleeOF(e: ExerciceOF): EtapeCorrection[] {
  if (e.variante === "domaines") return corrigeDomaines(e);
  if (e.variante === "expressions") return corrigeExpressions(e);
  return corrigeGraphes(e);
}


