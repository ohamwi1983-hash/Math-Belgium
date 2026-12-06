import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceContinuite } from "./index";
import { coursPoint, explicationConclusion, optionsConclusion, phraseConclusion } from "../communContinuite";

/**
 * Couche C — textes de `56gen75` « Continue en a ? » (cours, point 1). Source unique de l'écran, des aides, du corrigé
 * et du papier.
 */

type E = ExerciceContinuite;
export type PhaseContinuite = "image" | "limites" | "conclusion";
export const COURS_1 = coursPoint(1);

export const phasesContinuite = (_e: E): PhaseContinuite[] => ["image", "limites", "conclusion"];

export const aL = (e: E) => `${e.a}`;
export const limL = (e: E, cote: "" | "-" | "+" = "") => `\\lim\\limits_{x\\to ${e.a}${cote ? `^{${cote}}` : ""}}f(x)`;

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(". On se demande si "), lx("f"), tx(" est continue en "), lx(aL(e)), tx(".")];
}

export function libelle(_e: E, p: PhaseContinuite): string {
  return { image: "L'image de a", limites: "Limites à gauche et à droite", conclusion: "Conclusion" }[p];
}

export function consigne(e: E, p: PhaseContinuite): Frag[] {
  switch (p) {
    case "image":
      return [tx("Calcule "), lx(`f(${aL(e)})`), tx(", si cette image existe.")];
    case "limites":
      return [tx("Détermine la limite à gauche, puis la limite à droite de "), lx("f"), tx(" en "), lx(aL(e)), tx(".")];
    case "conclusion":
      return [lx("f"), tx(" est-elle continue en "), lx(aL(e)), tx(" ? Choisis ta réponse.")];
  }
}

export function champs(e: E, p: PhaseContinuite): ChampEcran[] {
  if (p === "image") return [{ label: `f(${e.a})`, labelLatex: `f(${aL(e)})=`, placeholder: "ex : 2,5", saisie: { type: "existence", valeur: "n'existe pas" } }];
  return [
    { label: `limite à gauche de ${e.a}`, labelLatex: `${limL(e, "-")}=`, placeholder: "ex : 2,5", saisie: { type: "limite", nExistePas: "pas de limite" } },
    { label: `limite à droite de ${e.a}`, labelLatex: `${limL(e, "+")}=`, placeholder: "ex : 2,5", saisie: { type: "limite", nExistePas: "pas de limite" } },
  ];
}

export const options = (e: E): OptionEcran[] => optionsConclusion(aL(e));
export const bonneOption = (e: E) => e.verdict;
export const explicationChoix = (e: E) => explicationConclusion(e.verdict, aL(e));

/* ------------------------------------------------------------------------------------------------
 * Aides (deux niveaux, jamais la réponse)
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseContinuite): AideEcran {
  switch (p) {
    case "image":
      return { texte: [tx("Cherche la ligne de la définition qui contient "), lx(`x=${aL(e)}`), tx(". S'il n'y en a pas, regarde si l'expression existe pour "), lx(`x=${aL(e)}`), tx(" (pas de division par 0).")] };
    case "limites":
      return { texte: [tx("À gauche, "), lx(`x<${aL(e)}`), tx(" ; à droite, "), lx(`x>${aL(e)}`), tx(". On n'utilise jamais la valeur en "), lx(aL(e)), tx(" elle-même : seulement les valeurs tout près.")] };
    case "conclusion":
      return {
        texte: [tx(`Définition ${COURS_1} : `), lx("f"), tx(" est continue en "), lx("a"), tx(" si "), lx("a\\in\\operatorname{dom}f"), tx(" et si "), lx("\\lim\\limits_{x\\to a}f(x)=f(a)"), tx(". On vérifie ces deux critères dans l'ordre.")],
      };
  }
}

export function aide2(e: E, p: PhaseContinuite): AideEcran | null {
  switch (p) {
    case "image":
      if (e.ferme === "gauche") return { texte: [tx("Ici, c'est la ligne « si "), lx(`x\\leqslant ${aL(e)}`), tx(" » : remplace "), lx("x"), tx(" par "), lx(aL(e)), tx(" dans "), lx(e.exprGauche), tx(".")] };
      if (e.ferme === "droite") return { texte: [tx("Ici, c'est la ligne « si "), lx(`x\\geqslant ${aL(e)}`), tx(" » : remplace "), lx("x"), tx(" par "), lx(aL(e)), tx(" dans "), lx(e.exprDroite), tx(".")] };
      if (e.ferme === "point") return { texte: [tx("Ici, la définition donne directement la valeur en "), lx(aL(e)), tx(" : c'est la ligne « si "), lx(`x=${aL(e)}`), tx(" ».")] };
      return { texte: [tx("Ici, il n'y a qu'une expression : remplace "), lx("x"), tx(" par "), lx(aL(e)), tx(" dans le dénominateur.")] };
    case "limites":
      switch (e.famille) {
        case "morceaux":
          return { texte: [tx("Ici, à gauche on utilise "), lx(e.exprGauche), tx(" et à droite "), lx(e.exprDroite), tx(". Ces expressions sont continues : remplace "), lx("x"), tx(" par "), lx(aL(e)), tx(".")] };
        case "quotient":
          return { texte: [tx("Ici, le numérateur et le dénominateur s'annulent en "), lx(aL(e)), tx(" : factorise le numérateur, puis simplifie par le facteur commun.")] };
        case "poly":
          return { texte: [tx("Ici, pour "), lx(`x\\neq ${aL(e)}`), tx(", "), lx(`f(x)=${e.exprGauche}`), tx(" : c'est un polynôme, continu partout.")] };
        case "sinus":
          return { texte: [tx("Ici, fais apparaître "), lx("\\dfrac{\\sin u}{u}"), tx(" avec "), lx("u"), tx(" égal à l'argument du sinus : "), lx("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1"), tx(".")] };
        case "xsin":
          return { texte: [tx("Ici, le sinus est compris entre −1 et 1 : encadre "), lx("f(x)"), tx(" entre deux expressions avec "), lx("|x|"), tx(", puis utilise le théorème du sandwich.")] };
        case "sin1x":
          return { texte: [tx("Ici, quand "), lx("x"), tx(" s'approche de 0, "), lx("\\dfrac{1}{x}"), tx(" devient immense : regarde comment se comportent les valeurs de "), lx("f(x)"), tx(".")] };
        case "inverse":
        case "carre":
          return { texte: [tx("Ici, le numérateur ne s'annule pas et le dénominateur tend vers 0 : la limite est infinie. Cherche le signe du dénominateur juste à gauche et juste à droite de "), lx(aL(e)), tx(".")] };
      }
      return null;
    case "conclusion":
      return { texte: [tx("Ici, relis tes deux réponses : "), lx(`f(${aL(e)})`), tx(" existe-t-elle ? La limite à gauche et la limite à droite sont-elles égales ? Si oui, cette limite vaut-elle "), lx(`f(${aL(e)})`), tx(" ?")] };
  }
}

export function messageIllisible(_e: E, p: PhaseContinuite): string {
  if (p === "image") return "Nombre non reconnu : écris un nombre, par exemple −3, 7/2 ou 2,5, ou choisis « N'existe pas ». Cette saisie ne compte pas comme une tentative.";
  if (p === "limites") return MESSAGES_56.limiteExiste;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseContinuite): Frag[] {
  switch (p) {
    case "image":
      return e.image ? [lx(`f(${aL(e)})=${e.image.l}`)] : [lx(`f(${aL(e)})`), tx(" n'existe pas : "), lx(aL(e)), tx(" n'est pas dans le domaine de "), lx("f"), tx(".")];
    case "limites": {
      const l = (v: typeof e.gauche) => (Number.isNaN(v.v) ? "\\text{n'existe pas}" : v.l);
      return [lx(`${limL(e, "-")}=${l(e.gauche)}`), tx(" et "), lx(`${limL(e, "+")}=${l(e.droite)}`)];
    }
    case "conclusion":
      return phraseConclusion(e.verdict, aL(e));
  }
}

export const recap = reponse;
