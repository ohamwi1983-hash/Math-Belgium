import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { latexF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";
import { nbL } from "../../commun56/lecture56";
import { polyL } from "../communRbarre56/ecriture";
import type { ExerciceDC } from "./index";
import { coursPoint } from "../communContinuite";

/**
 * Couche C — textes de `56gen80` « Trouver δ pour ε » (copie adaptée de `epsilonDelta/ui/format.ts`, 56gen68) :
 * consignes, énoncés du critère de continuité, aides à deux niveaux (jamais la réponse), réponses. Renvois « (cours,
 * point 2) » et, pour la définition de la limite, « (cours, point 1) ».
 */

type E = ExerciceDC;
export type PhaseDC = "definition" | "majorer" | "seuilNum" | "seuilFormule";
type P = PhaseDC;

export const COURS_2 = coursPoint(2);

export const phases = (_e: E): P[] => ["definition", "majorer", "seuilNum", "seuilFormule"];
export const estChoix = (_e: E, p: P): boolean => p === "definition";

export const xMoinsA = (a: number): string => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
export const xPlusA = (a: number): string => xMoinsA(-a);
export const fMoinsB = (b: number): string => (b === 0 ? "f(x)" : b > 0 ? `f(x)-${b}` : `f(x)+${-b}`);
/** Nombre rationnel : décimal s'il s'écrit avec au plus 7 décimales, sinon fraction. */
export function nombreL(q: Fr56): string {
  let d = q.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1 && q.d <= 1e7 ? nbL(q.n / q.d, 7) : latexF(q);
}

export function fL(e: E): string {
  if (e.variante === "affine") return polyL([e.m, e.p]);
  if (e.variante === "constante") return `${e.p}`;
  return polyL([1, 0, e.p]);
}
export const ecartL = (e: E): string => `|${fMoinsB(e.b)}|`;
/** Formule du cours : « \dfrac{\varepsilon}{4} », « \min\left(1\,;\,\dfrac{\varepsilon}{5}\right) ». */
export function formuleL(e: E): string {
  if (e.variante === "affine") return `\\dfrac{\\varepsilon}{${e.k}}`;
  if (e.variante === "constante") return "1";
  return `\\min\\left(1\\,;\\,\\dfrac{\\varepsilon}{${e.k}}\\right)`;
}

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère "), lx(`{f(x)=${fL(e)}}`), tx(" et le réel "), lx(`a=${e.a}`), tx(". On veut prouver avec le critère du cours que "), lx("f"), tx(" est continue en "), lx(`${e.a}`), tx(", où "), lx(`f(${e.a})=${e.b}`), tx(".")];
}

export function libelle(_e: E, p: P): string {
  return { definition: "Le critère", majorer: "La constante de l'écart", seuilNum: "δ pour une marge donnée", seuilFormule: "δ en fonction de ε" }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "definition":
      return [tx("Quel énoncé traduit « "), lx("f"), tx(" est continue en "), lx(`${e.a}`), tx(" » ?")];
    case "majorer":
      if (e.variante === "carre") return [tx("On a "), lx(`${ecartL(e)}=|${xMoinsA(e.a)}|\\cdot|${xPlusA(e.a)}|`), tx(". On impose "), lx(`|${xMoinsA(e.a)}|<1`), tx(" : alors "), lx(`|${xPlusA(e.a)}|<k`), tx(". Quel est le plus petit nombre "), lx("k"), tx(" qui convient ?")];
      return [tx("Pour tout réel "), lx("x"), tx(", écris l'écart sous la forme "), lx(`${ecartL(e)}=k\\,|${xMoinsA(e.a)}|`), tx(". Combien vaut "), lx("k"), tx(" ?")];
    case "seuilNum":
      return [tx("Pour "), lx(`\\varepsilon=${nombreL(e.marge)}`), tx(", donne un nombre "), lx("\\delta>0"), tx(" qui convient.")];
    case "seuilFormule":
      return [tx("Donne maintenant "), lx("\\delta"), tx(" en fonction de "), lx("\\varepsilon"), tx(" : une formule qui marche pour tout "), lx("\\varepsilon>0"), tx(".")];
  }
}

/* --- modes ----------------------------------------------------------------------------------- */

export function mode(e: E, p: P): ModeEcran {
  if (p === "definition") return { type: "choix", options: e.options.map((o) => ({ id: o.id, fragments: [lx(o.latex)] })) };
  if (p === "majorer") return { type: "champs", champs: [{ label: "k", labelLatex: "k=", placeholder: "ex : 0,7" }] };
  if (p === "seuilNum") return { type: "champs", champs: [{ label: "δ", labelLatex: "\\delta=", placeholder: e.variante === "constante" ? "ex : 0" : "ex : 137" }] };
  const champ: ChampEcran = {
    label: "δ en fonction de ε",
    labelLatex: "\\delta=",
    placeholder: "ex : 7eps − 1",
    apercuLatex: apercuFormule,
    aideSaisie: "Saisie : eps pour ε ; min(1 ; …) pour le plus petit de deux nombres.",
  };
  return { type: "champs", champs: [champ] };
}

/** Aperçu KaTeX léger d'une formule tapée (« ε/4 » → ε sur 4, « min(1;eps/5) »). */
function apercuFormule(texte: string): string | null {
  const s = texte.trim().replace(/^.*[=≤]/, "").trim();
  if (s === "" || /[^0-9a-zA-Zεϵ .,;+\-−–—*/()]/.test(s)) return null;
  const lettre = (u: string) => u.replace(/epsilon|eps|ε|ϵ/gi, "\\varepsilon ").replace(/[−–—]/g, "-").replace(/\*/g, "\\cdot ").replace(/,/g, "{,}").trim();
  const frac = (u: string) => {
    const m = /^\s*([^/]+)\/\s*([^/]+)\s*$/.exec(u);
    return m ? `\\dfrac{${lettre(m[1])}}{${lettre(m[2])}}` : lettre(u);
  };
  const mm = /^min\s*\((.*)[;]([^;]*)\)$/i.exec(s);
  return mm ? `\\min\\left(${frac(mm[1])}\\,;\\,${frac(mm[2])}\\right)` : frac(s);
}

export const bonneOption = (_e: E, p: P): string => (p === "definition" ? "bonne" : "");

/* --- aides ----------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "definition":
      return { texte: [tx(`Critère ${COURS_2} : on impose d'abord une marge ε autour de f(a) (« pour tout ε > 0 »). On répond par une distance δ autour de a (« il existe δ > 0 »).`)], latex: "\\forall\\varepsilon>0,\\ \\exists\\delta>0 :\\ |x-a|<\\delta\\ \\Longrightarrow\\ |f(x)-f(a)|<\\varepsilon" };
    case "majorer":
      if (e.variante === "carre") return { texte: [tx("Si "), lx("x"), tx(" est à moins de 1 de "), lx(`${e.a}`), tx(", alors "), lx("x"), tx(" est entre "), lx(`${e.a - 1}`), tx(" et "), lx(`${e.a + 1}`), tx(".")] };
      return { texte: [tx("Remplace "), lx("f(x)"), tx(" par son expression, puis écris l'écart le plus simplement possible.")] };
    case "seuilNum":
      if (e.variante === "constante") return { texte: [tx("Ici, l'écart est toujours nul : est-il plus petit que "), lx("\\varepsilon"), tx(" ?")] };
      return { texte: [tx("Si "), lx("|x-a|<\\delta"), tx(", l'écart est plus petit que "), lx("k\\,\\delta"), tx(". Il suffit que "), lx("k\\,\\delta\\leqslant\\varepsilon"), tx(". Tout δ plus petit convient aussi.")] };
    case "seuilFormule":
      return { texte: [tx("Refais le même calcul qu'à l'écran précédent, avec une marge quelconque "), lx("\\varepsilon"), tx(".")] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "definition":
      return { texte: [tx("Cherche l'énoncé qui commence par « pour tout ε » et dont la flèche part de la condition sur "), lx("x"), tx(".")] };
    case "majorer":
      if (e.variante === "affine") return { texte: [tx("Ici, "), lx(`${fMoinsB(e.b)}=${polyL([e.m, e.p - e.b])}`), tx(" : mets le coefficient de "), lx("x"), tx(" en évidence.")] };
      if (e.variante === "constante") return { texte: [tx("Ici, "), lx(`f(x)=f(${e.a})=${e.p}`), tx(" pour tout "), lx("x"), tx(" : que vaut l'écart ?")] };
      return { texte: [tx("Ici, "), lx(`${xPlusA(e.a)}`), tx(" est alors entre "), lx(`${2 * e.a - 1}`), tx(" et "), lx(`${2 * e.a + 1}`), tx(" : regarde sa valeur absolue.")] };
    case "seuilNum":
      if (e.variante === "constante") return { texte: [tx("Ici, n'importe quel nombre strictement positif convient.")] };
      if (e.variante === "carre") return { texte: [tx("Ici, il faut deux conditions : "), lx("\\delta\\leqslant 1"), tx(" (pour garder "), lx(`|${xPlusA(e.a)}|<${e.k}`), tx(") et "), lx(`${e.k}\\,\\delta\\leqslant ${nombreL(e.marge)}`), tx(".")] };
      return { texte: [tx("Ici, résous "), lx(`${e.k}\\,\\delta\\leqslant ${nombreL(e.marge)}`), tx(".")] };
    case "seuilFormule":
      if (e.variante === "constante") return { texte: [tx("Ici, n'importe quelle formule strictement positive convient, même une constante.")] };
      if (e.variante === "carre") return { texte: [tx("Ici, prends le plus petit des deux nombres 1 et "), lx(`\\dfrac{\\varepsilon}{${e.k}}`), tx(" : écris-le avec "), lx("\\min"), tx(".")] };
      return { texte: [tx("Ici, résous "), lx(`${e.k}\\,\\delta\\leqslant\\varepsilon`), tx(" en isolant "), lx("\\delta"), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: P): string {
  if (p === "definition") return "";
  if (p === "seuilFormule") return "Expression non reconnue : écris une formule en ε, par exemple ε/7 (ou eps/7) ou min(1 ; eps/7). Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 0,05 ou 1/20. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  const bonne = e.options.find((o) => o.id === "bonne")!;
  switch (p) {
    case "definition":
      return [lx(bonne.latex)];
    case "majorer":
      return e.variante === "carre" ? [lx(`|${xMoinsA(e.a)}|<1\\ \\Longrightarrow\\ |${xPlusA(e.a)}|<${e.k}`), tx(" : "), lx(`k=${e.k}`), tx(".")] : [lx(`${ecartL(e)}=${e.k}\\,|${xMoinsA(e.a)}|`), tx(" : "), lx(`k=${e.k}`), tx(".")];
    case "seuilNum":
      return e.variante === "constante" ? [tx("Tout nombre "), lx("\\delta>0"), tx(" convient, par exemple "), lx("\\delta=1"), tx(".")] : [lx(`\\delta=${nombreL(e.seuil)}`), tx(" (ou tout nombre strictement positif plus petit).")];
    case "seuilFormule":
      return e.variante === "constante" ? [tx("Toute formule strictement positive convient, par exemple "), lx("\\delta=1"), tx(".")] : [lx(`\\delta=${formuleL(e)}`), tx(" (ou toute formule positive plus petite).")];
  }
}

export const recap = reponse;

export function explicationChoix(_e: E, _p: P): string {
  return "« Pour tout ε > 0, il existe δ > 0 » : la marge sur f(x) est imposée, on répond par une distance sur x.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  return [...reponse(e, "majorer").slice(0, 1), tx(" ; "), ...reponse(e, "seuilNum"), tx(" ; "), ...reponse(e, "seuilFormule")];
}
