import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { aideSaisie, lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { FIN, coursPoint } from "../communEquationsTrigo";
import { serieSolL } from "../communEquationsTrigo/elementaires";
import { MESSAGE_SERIE, champSeries } from "../communEquationsTrigo/series";
import type { ExerciceEF } from "./index";

/**
 * Couche C — textes de `56gen123` « Équations avec formules » (cours, point 5). Source unique de l'écran, des aides, du
 * corrigé et du papier. Écrans : transformation (choix), équations simples (choix), solutions ; ou équation en t (choix),
 * valeurs de t (une par ligne), solutions ; homogène : d'abord « cos x = 0 donne-t-il des solutions ? » (choix).
 */

type E = ExerciceEF;
export type PhaseEF = "transformation" | "facteurs" | "cosNul" | "poser" | "racines" | "solutions";
export const COURS_5 = coursPoint(5);

export function phasesEF(e: E): PhaseEF[] {
  if (e.variante === "secondDegre") return ["poser", "racines", "solutions"];
  if (e.variante === "homogene") return ["cosNul", "poser", "racines", "solutions"];
  return ["transformation", "facteurs", "solutions"];
}

export function consigneGenerale(e: E): Frag[] {
  return [tx("On veut résoudre dans "), lx("\\mathbb{R}"), tx(" l'équation "), lx(e.equationL), tx(".")];
}

export function libelle(_e: E, p: PhaseEF): string {
  return { transformation: "L'équation transformée", facteurs: "Les équations simples", cosNul: "Le cas cos x = 0", poser: "L'équation en t", racines: "Les valeurs de t", solutions: "Les solutions" }[p];
}

export function consigne(e: E, p: PhaseEF): Frag[] {
  switch (p) {
    case "transformation":
      return [tx(e.variante === "duplication" ? "Utilise la formule de l'angle double, puis mets un facteur en évidence. Quelle équation obtiens-tu ? Choisis ta réponse." : "Transforme la somme en produit (formule de Simpson). Quelle équation obtiens-tu ? Choisis ta réponse.")];
    case "facteurs":
      return [tx("Un produit est nul si l'un de ses facteurs est nul. Quelles équations simples obtiens-tu ? Choisis ta réponse.")];
    case "cosNul":
      return [tx("C'est une équation homogène en "), lx("\\sin x"), tx(" et "), lx("\\cos x"), tx(". Avant de diviser par "), lx("\\cos^{2}x"), tx(", que se passe-t-il si "), lx("\\cos x=0"), tx(" ? Choisis ta réponse.")];
    case "poser":
      return e.variante === "homogene"
        ? [tx("Divise par "), lx("\\cos^{2}x"), tx(" (ou mets "), lx("\\cos x"), tx(" en évidence), puis pose "), lx("t=\\tan x"), tx(". Quelle équation en "), lx("t"), tx(" obtiens-tu ? Choisis ta réponse.")]
        : [tx("Écris l'équation avec "), lx(e.tL), tx(" seulement, puis pose "), lx(`t=${e.tL}`), tx(". Quelle équation en "), lx("t"), tx(" obtiens-tu ? Choisis ta réponse.")];
    case "racines":
      return [tx("Résous l'équation "), lx(e.polyTL), tx(" : donne chaque valeur de "), lx("t"), tx(" (valeurs exactes), même celles qui ne donneront pas de solution.")];
    case "solutions":
      return [tx("Résous l'équation de départ dans "), lx("\\mathbb{R}"), tx(" : écris chaque série de solutions ("), lx("k"), tx(` entier ; valeurs exactes si possible, sinon arrondies au centième).`)];
  }
}

export const OPTIONS_COS_NUL: OptionEcran[] = [
  { id: "aucune", fragments: [lx("\\cos x=0"), tx(" ne donne aucune solution : on peut diviser par "), lx("\\cos^{2}x"), tx(".")] },
  { id: "solutions", fragments: [lx("\\cos x=0"), tx(" donne des solutions : on les garde, puis on cherche les autres avec "), lx("\\cos x\\neq 0"), tx(".")] },
  { id: "toujours", fragments: [tx("Inutile de vérifier : on peut toujours diviser par "), lx("\\cos^{2}x"), tx(".")] },
];

export function mode(e: E, p: PhaseEF): ModeEcran {
  switch (p) {
    case "transformation":
      return { type: "choix", options: e.optionsTransformation };
    case "facteurs":
      return { type: "choix", options: e.optionsFacteurs };
    case "cosNul":
      return { type: "choix", options: OPTIONS_COS_NUL };
    case "poser":
      return { type: "choix", options: e.optionsPoser };
    case "racines":
      return {
        type: "champs",
        champs: [
          {
            label: "t",
            placeholder: "ex : 7/3",
            ...(e.racines.some((r) => r.l.includes("sqrt")) ? { aideSaisie: aideSaisie({ racine: true }) } : {}),
            saisie: { type: "liste", ajouter: "+ Ajouter une valeur", etiquette: (i, n) => (n === 1 ? "t=" : `t_{${i + 1}}=`) },
          },
        ],
      };
    case "solutions":
      return { type: "champs", champs: [champSeries()] };
  }
}

export function bonneOption(e: E, p: PhaseEF): string {
  if (p === "cosNul") return e.cosNulSolutions ? "solutions" : "aucune";
  return "juste";
}

export function explicationChoix(e: E, p: PhaseEF): string {
  switch (p) {
    case "transformation":
      return e.variante === "duplication" ? "sin 2x = 2 sin x cos x, puis on met en évidence le facteur commun (on ne divise pas : on perdrait des solutions)." : "Formule de Simpson : la demi-somme et la demi-différence des angles.";
    case "facteurs":
      return "Un produit est nul si au moins un facteur est nul : on garde tous les facteurs, reliés par « ou ».";
    case "cosNul":
      return e.cosNulSolutions ? "Il n'y a pas de terme en sin² x : si cos x = 0, chaque terme est nul, l'équation est vérifiée." : "Si cos x = 0, il reste le terme en sin² x, et sin² x = 1 : impossible. On peut diviser.";
    default:
      return e.variante === "homogene" ? "sin x ⁄ cos x = tan x et sin² x ⁄ cos² x = tan² x." : "On remplace pour n'avoir plus qu'une seule fonction, puis on pose t.";
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseEF): AideEcran {
  switch (p) {
    case "transformation":
      return e.variante === "duplication"
        ? { texte: [tx(`Formule de duplication ${COURS_5} :`)], latex: e.formuleL }
        : { texte: [tx(`Formules de Simpson ${COURS_5} : la somme devient un produit.`)], latex: "\\sin p+\\sin q=2\\sin\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}\\qquad\\cos p+\\cos q=2\\cos\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}" };
    case "facteurs":
      return { texte: [tx("Un produit de facteurs est nul si et seulement si l'un des facteurs est nul.")] };
    case "cosNul":
      return { texte: [tx(`On ne divise jamais par un nombre qui peut être nul ${COURS_5} : remplace `), lx("\\cos x"), tx(" par 0 dans l'équation et regarde ce qui reste.")] };
    case "poser":
      return e.variante === "homogene"
        ? { texte: [tx("En divisant chaque terme par "), lx("\\cos^{2}x"), tx(" :")], latex: "\\dfrac{\\sin^{2}x}{\\cos^{2}x}=\\tan^{2}x\\qquad\\dfrac{\\sin x\\cos x}{\\cos^{2}x}=\\tan x" }
        : { texte: [tx("Remplace pour ne garder que "), lx(e.tL), tx(" :")], latex: "\\sin^{2}x+\\cos^{2}x=1\\qquad\\cos 2x=2\\cos^{2}x-1=1-2\\sin^{2}x" };
    case "racines":
      return { texte: [tx("Équation du second degré : calcule le discriminant, ou factorise.")], latex: "\\Delta=b^{2}-4ac\\qquad t=\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}" };
    case "solutions":
      return {
        texte: [tx("Résous chaque équation simple, puis réunis les séries. Un sinus ou un cosinus est toujours entre −1 et 1. Rappel :")],
        latex: "\\sin X=\\sin\\alpha\\iff X=\\alpha+2k\\pi\\ \\text{ou}\\ X=\\pi-\\alpha+2k\\pi\\qquad\\tan X=\\tan\\alpha\\iff X=\\alpha+k\\pi",
      };
  }
}

export function aide2(e: E, p: PhaseEF): AideEcran | null {
  switch (p) {
    case "transformation":
      return e.variante === "duplication"
        ? { texte: [tx("Ici, après la formule : "), lx(e.lignesTransformation[e.lignesTransformation.length - 2][0]), tx(". Quel facteur est commun aux deux termes ?")] }
        : { texte: [tx("Ici, "), lx(e.lignesTransformation[0][0])] };
    case "facteurs":
      return { texte: [tx("Ici, le produit est "), lx(e.produitL.replace(/=0$/, "")), tx(". Écris « facteur = 0 » pour chaque facteur qui contient x.")] };
    case "cosNul":
      return { texte: [tx("Ici, avec "), lx("\\cos x=0"), tx(" (donc "), lx("\\sin^{2}x=1"), tx("), remplace dans chaque terme de "), lx(e.equationL), tx(". Que reste-t-il ?")] };
    case "poser":
      return { texte: [tx("Ici, "), lx(e.lignesPoser[0][0]), tx(e.lignesPoser.length > 1 ? " ; réduis, puis pose t." : ".")] };
    case "racines": {
      return { texte: [tx(`Ici, il y a ${e.racines.length === 1 ? "une seule valeur (équation du premier degré)" : "deux valeurs"} à trouver.`)] };
    }
    case "solutions": {
      const retenues = e.elementaires.map((el) => `\\${el.fn} ${el.k === 1 ? "x" : `${el.k}x`}=${el.val.l}`).join("\\ \\text{ou}\\ ");
      const rejet = e.racines.some((r) => Math.abs(r.v) > 1) && e.variante === "secondDegre";
      return { texte: [tx("Ici, résous "), lx(retenues), tx(rejet ? ". Les autres valeurs de t sont hors de [−1 ; 1] : elles ne donnent rien." : ".")] };
    }
  }
}

export function messageIllisible(_e: E, p: PhaseEF): string {
  if (p === "racines") return "Valeur non reconnue : écris chaque valeur dans sa case, par exemple −3, 7/2 ou √5 (ou sqrt(5))." + FIN;
  if (p === "solutions") return MESSAGE_SERIE;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function solutionsL(e: E): string {
  if (e.series.length === 0) return "S=\\varnothing";
  return `S${e.exact ? "=" : "\\approx"}\\left\\{${e.series.map(serieSolL).join("\\,;\\,")}\\;\\middle|\\;k\\in\\mathbb{Z}\\right\\}`;
}

export function reponse(e: E, p: PhaseEF): Frag[] {
  switch (p) {
    case "transformation":
      return [lx(e.produitL)];
    case "facteurs":
      return [lx(e.facteursL)];
    case "cosNul":
      return OPTIONS_COS_NUL.find((o) => o.id === bonneOption(e, p))!.fragments;
    case "poser":
      return [lx(e.polyTL)];
    case "racines":
      return [lx(e.racines.map((r, i) => `${e.racines.length === 1 ? "t" : `t_{${i + 1}}`}=${r.l}`).join("\\quad "))];
    case "solutions":
      return [lx(solutionsL(e))];
  }
}
export const recap = reponse;
