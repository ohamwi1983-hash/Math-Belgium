import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceCotes, ExerciceInfini, ExerciceQuotient, ExerciceTrigoLim, ExerciceUnMoinsCos } from "./index";
import { angleL, fr56, latexF, sousL } from "../communLimitesCalcul/outils";

/**
 * Couche C — textes de `56gen73` « sin x ⁄ x et limites trigonométriques » (cours, point 11 ; sandwich : point 6 ;
 * composée : point 7). Source unique de l'écran, des aides, du corrigé et du papier. Angles en radians.
 */

type E = ExerciceTrigoLim;
export type PhaseTrigoLim = "reecrire" | "limiteRef" | "conjugue" | "facteur" | "numerateur" | "signes" | "limites" | "methode" | "conclure";
export const COURS_11 = "(cours, point 11)";

export function phasesTrigoLim(e: E): PhaseTrigoLim[] {
  switch (e.variante) {
    case "quotient":
      return ["reecrire", "limiteRef", "conclure"];
    case "unMoinsCos":
      return ["conjugue", "facteur", "conclure"];
    case "cotes":
      return ["numerateur", "signes", "limites"];
    case "infini":
      return ["methode", "conclure"];
  }
}
export const PHASES_CHOIX: PhaseTrigoLim[] = ["reecrire", "conjugue", "signes", "methode"];

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

const ax = (a: number) => (a === 1 ? "x" : `${a}x`);
/** « \sin x », « \sin(3x) ». */
export const trigL = (fn: "sin" | "cos" | "tan", a: number) => (a === 1 ? `\\${fn} x` : `\\${fn}(${a}x)`);
/** « \sin^{2}x », « \sin^{2}(3x) ». */
const trig2L = (fn: "sin" | "cos", a: number) => (a === 1 ? `\\${fn}^{2}x` : `\\${fn}^{2}(${a}x)`);
const coefK = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);
const fracSigne = (k: number, den: string) => `${k < 0 ? "-" : ""}\\dfrac{${Math.abs(k)}}{${den}}`;
/** sin(ax)/(ax). */
export const refL = (a: number) => `\\dfrac{${trigL("sin", a)}}{${ax(a)}}`;

export function fonctionL(e: E): string {
  switch (e.variante) {
    case "quotient":
      if (e.forme === "sinSurX") return `\\dfrac{${coefK(e.k)}${trigL("sin", e.a)}}{${ax(e.b)}}`;
      if (e.forme === "tanSurX") return `\\dfrac{${trigL("tan", e.a)}}{${ax(e.b)}}`;
      return `\\dfrac{${trigL("sin", e.a)}}{${trigL("sin", e.b)}}`;
    case "unMoinsCos":
      return `\\dfrac{1-${trigL("cos", e.a)}}{${e.forme === "surX" ? ax(e.b) : e.forme === "surX2" ? `${e.b === 1 ? "" : e.b}x^{2}` : trigL("sin", e.b)}}`;
    case "cotes":
      if (e.forme === "inverseSin") return fracSigne(e.k, "\\sin x");
      if (e.forme === "inverseCos") return fracSigne(e.k, "\\cos x");
      if (e.forme === "tangente") return `${coefK(e.k)}\\tan x`;
      return `\\dfrac{${coefK(e.k)}x}{\\tan x+1}`;
    case "infini":
      if (e.forme === "sinSurX") return `\\dfrac{${coefK(e.k)}${trigL("sin", e.a)}}{${ax(e.b)}}`;
      if (e.forme === "cosInverse") return `\\cos\\dfrac{${e.a}}{x}`;
      if (e.forme === "sinInverse") return `\\sin\\dfrac{${e.a}}{x}`;
      if (e.forme === "xPlusSin") return `x+${coefK(e.k)}\\sin x`;
      return `\\dfrac{${ax(e.a)}+\\cos x}{${ax(e.b)}}`;
  }
}

export function pointL(e: E): string {
  if (e.variante === "cotes") return angleL(e.alpha);
  if (e.variante === "infini") return e.sens > 0 ? "+\\infty" : "-\\infty";
  return "0";
}
export const limL = (e: E, expr = "f(x)", cote = "") => `\\lim\\limits_{x\\to ${sousL(pointL(e))}${cote}}${expr}`;

/** Dénominateur étudié (cotes). */
export function denominateurL(e: ExerciceCotes): string {
  if (e.forme === "inverseSin") return "\\sin x";
  if (e.forme === "tanPlusUn") return "\\tan x+1";
  return "\\cos x";
}
export function numerateurL(e: ExerciceCotes): string {
  if (e.forme === "tangente") return `\\left(${coefK(e.k)}\\sin x\\right)`;
  if (e.forme === "tanPlusUn") return `\\left(${coefK(e.k)}x\\right)`;
  return `${e.k}`;
}

export const limiteL = (e: E) => (e.variante === "quotient" || e.variante === "unMoinsCos" ? latexF(e.limite) : e.variante === "infini" ? e.limite.l : "");

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function donnees(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${fonctionL(e)}`), tx(" ("), lx("x"), tx(" en radians).")];
}

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "cotes") return [...donnees(e), tx(" On étudie "), lx("f"), tx(" près de "), lx(`x=${pointL(e)}`), tx(".")];
  return [...donnees(e), tx(" On cherche "), lx(limL(e)), tx(".")];
}

export function libelle(e: E, phase: PhaseTrigoLim): string {
  switch (phase) {
    case "reecrire":
      return "Faire apparaître sin u ⁄ u";
    case "limiteRef":
      return "Limite remarquable";
    case "conjugue":
      return "Expression conjuguée";
    case "facteur":
      return "Limite d'un facteur";
    case "numerateur":
      return "Limite du numérateur";
    case "signes":
      return "Signe du dénominateur";
    case "limites":
      return "Limites à gauche et à droite";
    case "methode":
      return "Choisir l'outil";
    case "conclure":
      return e.variante === "infini" ? "Limite" : "Conclure";
  }
}

export function consigne(e: E, phase: PhaseTrigoLim): Frag[] {
  switch (phase) {
    case "reecrire":
      return [tx("Quelle écriture de "), lx("f(x)"), tx(" fait apparaître la limite remarquable "), lx("\\dfrac{\\sin u}{u}"), tx(", avec "), lx("u\\to 0"), tx(" ?")];
    case "limiteRef": {
      const a = (e as ExerciceQuotient).a;
      return [tx("Calcule "), lx(`\\lim\\limits_{x\\to 0}${refL(a)}`), tx(".")];
    }
    case "conjugue": {
      const a = (e as ExerciceUnMoinsCos).a;
      return [tx("On multiplie le numérateur et le dénominateur par "), lx(`1+${trigL("cos", a)}`), tx(". Que vaut "), lx(`\\left(1-${trigL("cos", a)}\\right)\\left(1+${trigL("cos", a)}\\right)`), tx(" ?")];
    }
    case "facteur": {
      const a = (e as ExerciceUnMoinsCos).a;
      return [tx("Calcule "), lx(`\\lim\\limits_{x\\to 0}\\left(1+${trigL("cos", a)}\\right)`), tx(".")];
    }
    case "numerateur":
      return [tx("Calcule la limite du numérateur "), lx(numerateurL(e as ExerciceCotes)), tx(" quand "), lx(`x\\to ${pointL(e)}`), tx(".")];
    case "signes":
      return [tx("Le dénominateur "), lx(denominateurL(e as ExerciceCotes)), tx(" tend vers 0. Quel est son signe juste à gauche et juste à droite de "), lx(pointL(e)), tx(" ?")];
    case "limites":
      return [tx("Donne les limites de "), lx("f"), tx(" à gauche et à droite de "), lx(pointL(e)), tx(".")];
    case "methode":
      return [tx("Quel outil du cours permet de calculer "), lx(limL(e)), tx(" ?")];
    case "conclure":
      return [tx("Calcule "), lx(limL(e)), tx(".")];
  }
}

export function champs(e: E, phase: PhaseTrigoLim): ChampEcran[] {
  switch (phase) {
    case "limiteRef":
      return [{ label: "limite remarquable", labelLatex: `\\lim\\limits_{x\\to 0}${refL((e as ExerciceQuotient).a)}=`, placeholder: "ex : 7/13" }];
    case "facteur":
      return [{ label: "limite de 1 + cos", labelLatex: `\\lim\\limits_{x\\to 0}\\left(1+${trigL("cos", (e as ExerciceUnMoinsCos).a)}\\right)=`, placeholder: "ex : 7/13" }];
    case "numerateur":
      return [{ label: "limite du numérateur", labelLatex: `\\lim\\limits_{x\\to ${sousL(pointL(e))}}${numerateurL(e as ExerciceCotes)}=`, placeholder: "ex : 13/7 ou −π/7 (ou -pi/7)" }];
    case "limites":
      return [
        { label: "limite à gauche", labelLatex: `${limL(e, "f(x)", "^{-}")}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
        { label: "limite à droite", labelLatex: `${limL(e, "f(x)", "^{+}")}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
      ];
    case "conclure":
      return [{ label: "limite de f", labelLatex: `${limL(e)}=`, placeholder: "ex : 17/13", ...(e.variante === "infini" ? { saisie: { type: "limite" as const } } : {}) }];
    default:
      return [];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Choix
 * ---------------------------------------------------------------------------------------------- */

function optionQuotient(e: ExerciceQuotient, id: string): string {
  const c = latexF(e.limite);
  if (e.forme === "sinSurX") {
    if (id === "bonne") return `${c}\\cdot${refL(e.a)}`;
    if (id === "inverse") return `${latexF(fr56(e.k * e.b, e.a))}\\cdot${refL(e.a)}`;
    return e.a === 1 ? `${coefK(e.k) || "1"}\\cdot\\dfrac{\\sin x}{x}` : `${c}\\cdot\\dfrac{\\sin x}{x}`;
  }
  if (e.forme === "tanSurX") {
    if (id === "bonne") return `${c}\\cdot${refL(e.a)}\\cdot\\dfrac{1}{${trigL("cos", e.a)}}`;
    if (id === "inverse") return `${latexF(fr56(e.b, e.a))}\\cdot${refL(e.a)}\\cdot\\dfrac{1}{${trigL("cos", e.a)}}`;
    return `${c}\\cdot\\dfrac{\\tan x}{x}`;
  }
  if (id === "bonne") return `${c}\\cdot${refL(e.a)}\\cdot\\dfrac{${ax(e.b)}}{${trigL("sin", e.b)}}`;
  if (id === "inverse") return `${latexF(fr56(e.b, e.a))}\\cdot${refL(e.a)}\\cdot\\dfrac{${ax(e.b)}}{${trigL("sin", e.b)}}`;
  return `\\dfrac{\\sin ${e.a}}{\\sin ${e.b}}`;
}

const OPTIONS_SIGNES: { id: string; g: string; d: string }[] = [
  { id: "mp", g: "0^{-}", d: "0^{+}" },
  { id: "pm", g: "0^{+}", d: "0^{-}" },
  { id: "pp", g: "0^{+}", d: "0^{+}" },
  { id: "mm", g: "0^{-}", d: "0^{-}" },
];

const OPTIONS_METHODE: Record<string, Frag[]> = {
  sandwich: [tx("Le théorème du sandwich (un encadrement)")],
  composee: [tx("La limite d'une fonction composée")],
  comparaison: [tx("Le théorème de comparaison (minorer ou majorer)")],
  remarquable: [tx("La limite remarquable "), lx("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1")],
};

export function options(e: E, phase: PhaseTrigoLim): OptionEcran[] {
  if (phase === "reecrire") {
    const q = e as ExerciceQuotient;
    return q.ordre.map((id) => ({ id, fragments: [lx(`f(x)=${optionQuotient(q, id)}`)] }));
  }
  if (phase === "conjugue") {
    const u = e as ExerciceUnMoinsCos;
    const L: Record<string, string> = { sin2: trig2L("sin", u.a), cos2: trig2L("cos", u.a), carre: `1-2${trigL("cos", u.a)}+${trig2L("cos", u.a)}`, un: "1" };
    return u.ordre.map((id) => ({ id, fragments: [lx(L[id])] }));
  }
  if (phase === "signes") return OPTIONS_SIGNES.map((o) => ({ id: o.id, fragments: [tx("À gauche : "), lx(o.g), tx(" ; à droite : "), lx(o.d)] }));
  return (e as ExerciceInfini).ordre.map((id) => ({ id, fragments: OPTIONS_METHODE[id] }));
}

export function bonneOption(e: E, phase: PhaseTrigoLim): string {
  if (phase === "reecrire") return "bonne";
  if (phase === "conjugue") return "sin2";
  if (phase === "signes") {
    const c = e as ExerciceCotes;
    return c.signeGauche < 0 ? (c.signeDroite > 0 ? "mp" : "mm") : c.signeDroite > 0 ? "pp" : "pm";
  }
  const i = e as ExerciceInfini;
  if (i.forme === "cosInverse" || i.forme === "sinInverse") return "composee";
  if (i.forme === "xPlusSin") return "comparaison";
  return "sandwich";
}

export function explicationChoix(e: E, phase: PhaseTrigoLim): string {
  if (phase === "reecrire") return "On veut le même angle au numérateur et au dénominateur : sin(ax) divisé par ax. On compense par le facteur constant.";
  if (phase === "conjugue") return "C'est le produit remarquable (1 − c)(1 + c) = 1 − c², et 1 − cos² = sin² (relation fondamentale).";
  if (phase === "signes") return "Regarde la courbe de la fonction au dénominateur : croissante, elle passe de négative à positive ; décroissante, l'inverse.";
  const i = e as ExerciceInfini;
  if (i.forme === "cosInverse" || i.forme === "sinInverse") return "La fonction intérieure a/x tend vers 0 ; on applique ensuite cos ou sin, qui sont continues en 0.";
  if (i.forme === "xPlusSin") return "sin x reste entre −1 et 1 : on minore (ou majore) f par une fonction affine qui tend vers l'infini.";
  return "sin et cos restent entre −1 et 1 : on encadre la fraction par deux fonctions qui tendent vers la même limite.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseTrigoLim): AideEcran {
  switch (phase) {
    case "reecrire":
      return { texte: [tx(`Limite remarquable ${COURS_11} : si u tend vers 0, alors`)], latex: "\\dfrac{\\sin u}{u}\\to 1" };
    case "limiteRef":
      return { texte: [tx("Pose "), lx(`u=${ax((e as ExerciceQuotient).a)}`), tx(". Quand "), lx("x"), tx(" tend vers 0, "), lx("u"), tx(" tend aussi vers 0.")] };
    case "conjugue":
      return { texte: [tx("Produit remarquable et relation fondamentale de la trigonométrie :")], latex: "(1-c)(1+c)=1-c^{2}\\qquad \\cos^{2}\\theta+\\sin^{2}\\theta=1" };
    case "facteur":
      return { texte: [tx("Remplace "), lx("x"), tx(" par 0 : "), lx("\\cos 0"), tx(" vaut combien ?")] };
    case "numerateur":
      return { texte: [tx("Le numérateur ne pose pas de problème : remplace "), lx("x"), tx(" par "), lx(pointL(e)), tx(".")] };
    case "signes":
      return { texte: [tx("Pense à la courbe de "), lx(denominateurL(e as ExerciceCotes)), tx(" près de "), lx(pointL(e)), tx(" : croissante ou décroissante ?")] };
    case "limites":
      return { texte: [tx("Forme « nombre non nul ⁄ 0 » : la limite est infinie. Applique la règle des signes de chaque côté.")] };
    case "methode":
      return { texte: [tx("Le sinus et le cosinus n'ont pas de limite en l'infini, mais ils restent entre −1 et 1.")] };
    case "conclure":
      if (e.variante === "infini") return { texte: [tx("Utilise l'outil choisi à l'écran précédent.")] };
      return { texte: [tx("Limite d'un produit : c'est le produit des limites de chaque facteur.")] };
  }
}

export function aide2(e: E, phase: PhaseTrigoLim): AideEcran | null {
  switch (phase) {
    case "reecrire": {
      const q = e as ExerciceQuotient;
      return { texte: [tx("Ici, il faut "), lx(ax(q.a)), tx(" sous "), lx(trigL("sin", q.a)), tx(". Multiplie et divise par "), lx(`${q.a}`), tx(".")] };
    }
    case "limiteRef":
      return { texte: [tx("Ici, c'est exactement "), lx("\\dfrac{\\sin u}{u}"), tx(" avec "), lx("u\\to 0"), tx(".")] };
    case "conjugue":
      return { texte: [tx("Ici, "), lx(`c=${trigL("cos", (e as ExerciceUnMoinsCos).a)}`), tx(" : développe, puis remplace "), lx("1-\\cos^{2}"), tx(".")] };
    case "facteur":
      return { texte: [lx(`${trigL("cos", (e as ExerciceUnMoinsCos).a)}`), tx(" tend vers "), lx("\\cos 0"), tx(".")] };
    case "numerateur": {
      const c = e as ExerciceCotes;
      if (c.forme === "tangente") return { texte: [tx("Ici, "), lx("\\tan x=\\dfrac{\\sin x}{\\cos x}"), tx(" : calcule "), lx(`\\sin\\left(${pointL(e)}\\right)`), tx(".")] };
      if (c.forme === "tanPlusUn") return { texte: [tx("Ici, multiplie "), lx(`${c.k}`), tx(" par "), lx(pointL(e)), tx(".")] };
      return { texte: [tx("Ici, le numérateur est un nombre fixe.")] };
    }
    case "signes": {
      const c = e as ExerciceCotes;
      if (c.forme === "tanPlusUn") return { texte: [lx("\\tan"), tx(" est croissante sur chaque intervalle où elle est définie, et "), lx(`\\tan\\left(${pointL(e)}\\right)=-1`), tx(".")] };
      return { texte: [tx("Ici, place "), lx(pointL(e)), tx(" sur le cercle trigonométrique, puis tourne un peu dans chaque sens.")] };
    }
    case "limites":
      return { texte: [tx("Ici, le numérateur tend vers "), lx((e as ExerciceCotes).limNum.l), tx(". Combine son signe avec celui du dénominateur.")] };
    case "methode": {
      const i = e as ExerciceInfini;
      if (i.forme === "cosInverse" || i.forme === "sinInverse") return { texte: [tx("Ici, que devient "), lx(`\\dfrac{${i.a}}{x}`), tx(" quand "), lx("x"), tx(" devient très grand ?")] };
      if (i.forme === "xPlusSin") return { texte: [tx("Ici, "), lx(`x-${i.k}\\leqslant f(x)\\leqslant x+${i.k}`), tx(".")] };
      return { texte: [tx("Ici, le numérateur oscille, mais le dénominateur devient très grand.")] };
    }
    case "conclure":
      if (e.variante === "infini") {
        const i = e as ExerciceInfini;
        if (i.forme === "sinSurX") return { texte: [tx("Ici :")], latex: `-\\dfrac{${i.k}}{${ax(i.b)}}\\leqslant f(x)\\leqslant \\dfrac{${i.k}}{${ax(i.b)}}\\ \\text{pour}\\ x>0` };
        if (i.forme === "affinePlusCos") return { texte: [tx("Ici, sépare la fraction :")], latex: `f(x)=${latexF(fr56(i.a, i.b))}+\\dfrac{\\cos x}{${ax(i.b)}}` };
        if (i.forme === "xPlusSin") return { texte: [tx("Ici, la fonction minorante (ou majorante) tend vers "), lx(i.sens > 0 ? "+\\infty" : "-\\infty"), tx(".")] };
        return { texte: [tx("Ici, applique "), lx(i.forme === "cosInverse" ? "\\cos" : "\\sin"), tx(" à la limite de "), lx(`\\dfrac{${i.a}}{x}`), tx(".")] };
      }
      return { texte: [tx("Ici, tous les facteurs autres que la constante tendent vers 1"), ...(e.variante === "unMoinsCos" && e.forme !== "surX2" ? [tx(", sauf un qui tend vers 0")] : []), tx(".")] };
  }
}

export function messageIllisible(e: E, phase: PhaseTrigoLim): string {
  if (phase === "numerateur") return "Nombre non reconnu : écris un nombre exact, par exemple 2, −1 ou −π/2 (ou -pi/2). Cette saisie ne compte pas comme une tentative.";
  if (e.variante === "cotes" || e.variante === "infini") return MESSAGES_56.limite;
  return "Nombre non reconnu : écris un nombre exact, par exemple 3/2 ou 0. Cette saisie ne compte pas comme une tentative.";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseTrigoLim): Frag[] {
  switch (phase) {
    case "reecrire":
    case "conjugue":
    case "signes":
    case "methode": {
      const o = options(e, phase).find((x) => x.id === bonneOption(e, phase));
      return o ? (phase === "conjugue" ? [lx(`\\left(1-${trigL("cos", (e as ExerciceUnMoinsCos).a)}\\right)\\left(1+${trigL("cos", (e as ExerciceUnMoinsCos).a)}\\right)=${trig2L("sin", (e as ExerciceUnMoinsCos).a)}`)] : o.fragments) : [];
    }
    case "limiteRef":
      return [lx(`\\lim\\limits_{x\\to 0}${refL((e as ExerciceQuotient).a)}=1`)];
    case "facteur":
      return [lx(`\\lim\\limits_{x\\to 0}\\left(1+${trigL("cos", (e as ExerciceUnMoinsCos).a)}\\right)=2`)];
    case "numerateur": {
      const c = e as ExerciceCotes;
      return [lx(`\\lim\\limits_{x\\to ${sousL(pointL(e))}}${numerateurL(c)}=${c.limNum.l}`)];
    }
    case "limites": {
      const c = e as ExerciceCotes;
      return [lx(`${limL(e, "f(x)", "^{-}")}=${c.limGauche.l}`), tx(" et "), lx(`${limL(e, "f(x)", "^{+}")}=${c.limDroite.l}`)];
    }
    case "conclure":
      return [lx(`${limL(e)}=${limiteL(e)}`)];
  }
}

export const recap = reponse;
