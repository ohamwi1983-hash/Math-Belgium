import type { AideEcran, ChampEcran, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceParametre } from "./index";
import { irrationnelles, polyA } from "./index";
import { coursPoint } from "../communContinuite";

/**
 * Couche C — textes de `56gen76` « Rendre f continue : le paramètre » (cours, point 1). Source unique de l'écran, des
 * aides, du corrigé et du papier.
 */

type E = ExerciceParametre;
export type PhaseParametre = "limites" | "equation" | "solutions";
export const COURS_1 = coursPoint(1);
const FIN = " Cette saisie ne compte pas comme une tentative.";

export const phasesParametre = (_e: E): PhaseParametre[] => ["limites", "equation", "solutions"];

export const cL = (e: E) => `${e.c}`;
export const limDroiteL = (e: E) => `\\lim\\limits_{x\\to ${e.c}^{+}}f(x)`;
/** L'équation attendue, côte à côte : « 4a^2-a=2a+4 ». */
export const equationL = (e: E) => `${polyA(e.imagePoly)}=${polyA(e.droitePoly)}`;
/** L'équation réduite : « 4a^2-3a-4=0 ». */
export const equationReduiteL = (e: E) => `${polyA(e.T)}=0`;

export function consigneGenerale(e: E): Frag[] {
  return [tx("Soit "), lx("a"), tx(" un nombre réel. On considère la fonction "), lx(`f(x)=${e.fL}`), tx(". On cherche les valeurs de "), lx("a"), tx(" pour lesquelles "), lx("f"), tx(" est continue en "), lx(cL(e)), tx(".")];
}

export function libelle(_e: E, p: PhaseParametre): string {
  return { limites: "f(c) et la limite à droite", equation: "L'équation en a", solutions: "Les valeurs de a" }[p];
}

export function consigne(e: E, p: PhaseParametre): Frag[] {
  switch (p) {
    case "limites":
      return [tx("Calcule "), lx(`f(${cL(e)})`), tx(", puis la limite à droite de "), lx("f"), tx(" en "), lx(cL(e)), tx(", en fonction de "), lx("a"), tx(".")];
    case "equation":
      return [tx("Écris l'équation en "), lx("a"), tx(" qui traduit la continuité de "), lx("f"), tx(" en "), lx(cL(e)), tx(".")];
    case "solutions":
      return [tx("Résous cette équation : donne toutes les valeurs de "), lx("a"), tx(" pour lesquelles "), lx("f"), tx(" est continue en "), lx(cL(e)), tx(" (valeurs exactes).")];
  }
}

export function champs(e: E, p: PhaseParametre): ChampEcran[] {
  switch (p) {
    case "limites":
      return [
        { label: `f(${e.c})`, labelLatex: `f(${cL(e)})=`, placeholder: "ex : 5a^3 + 1", apercu: true },
        { label: `limite à droite de ${e.c}`, labelLatex: `${limDroiteL(e)}=`, placeholder: "ex : 5a^3 + 1", apercu: true },
      ];
    case "equation":
      return [{ label: "équation en a", labelLatex: "\\text{équation :}", placeholder: "ex : 2a^3 − 1 = 5a", apercu: true }];
    case "solutions":
      return [
        {
          label: "valeurs de a",
          labelLatex: "a=",
          placeholder: "ex : 7/9",
          aideSaisie: "Saisie : sqrt(…) ou √ pour la racine carrée, / pour une fraction.",
          saisie: {
            type: "liste",
            ajouter: "+ Ajouter une valeur",
            etiquette: (i, n) => (n === 1 ? "a=" : `a_{${i + 1}}=`),
            aucune: { libelle: "Aucune valeur", auMoinsUne: "Au moins une valeur", valeur: "aucune" },
          },
        },
      ];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseParametre): AideEcran {
  switch (p) {
    case "limites":
      return { texte: [tx("La ligne qui contient "), lx(`x=${cL(e)}`), tx(" donne "), lx(`f(${cL(e)})`), tx(". À droite de "), lx(cL(e)), tx(", on utilise l'autre ligne : la lettre "), lx("a"), tx(" reste une lettre.")] };
    case "equation":
      return { texte: [tx(`Définition ${COURS_1} : `), lx("f"), tx(" est continue en "), lx("c"), tx(" si la limite en "), lx("c"), tx(" existe et vaut "), lx("f(c)"), tx(". À gauche, la limite est déjà "), lx(`f(${cL(e)})`), tx(".")] };
    case "solutions":
      return e.variante === "lineaire"
        ? { texte: [tx("C'est une équation du premier degré en "), lx("a"), tx(" : ramène tout dans un membre, puis isole "), lx("a"), tx(".")] }
        : { texte: [tx("Ramène tout dans un membre. Si le terme en "), lx("a^{2}"), tx(" reste, calcule le discriminant :")], latex: "\\Delta=b^{2}-4ac" };
  }
}

export function aide2(e: E, p: PhaseParametre): AideEcran | null {
  switch (p) {
    case "limites":
      if (e.variante === "sinus") return { texte: [tx("Ici, à droite, sépare le produit : "), lx(`\\left(ax${e.m < 0 ? "-" : "+"}${Math.abs(e.m)}\\right)`), tx(" tend vers une valeur simple, et "), lx(e.n === 1 ? "\\dfrac{\\sin x}{x}" : `\\dfrac{\\sin(${e.n}x)}{x}=${e.n}\\cdot\\dfrac{\\sin(${e.n}x)}{${e.n}x}`), tx(" aussi.")] };
      return { texte: [tx("Ici, remplace "), lx("x"), tx(" par "), lx(cL(e)), tx(" dans "), lx(e.gaucheL), tx(", puis dans "), lx(e.droiteL), tx(".")] };
    case "equation":
      return { texte: [tx("Ici, écris « "), lx(`f(${cL(e)})`), tx(" = limite à droite » avec tes deux expressions de l'écran précédent.")] };
    case "solutions":
      if (e.variante === "lineaire") return { texte: [tx("Ici, ramène tout dans le premier membre. Que vaut le coefficient de "), lx("a"), tx(" ?")] };
      return { texte: [tx("Ici, mets l'équation sous la forme "), lx("\\ldots a^{2}+\\ldots a+\\ldots=0"), tx(", puis regarde le signe de "), lx("\\Delta"), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseParametre): string {
  if (p === "limites") return "Expression non reconnue : écris une expression en a, par exemple 3a^2 − 2a ou 5 (sans x)." + FIN;
  if (p === "equation") return "Équation non reconnue : écris deux expressions en a séparées par « = », par exemple 2a^3 − 1 = 5a." + FIN;
  return "Valeur non reconnue : écris chaque valeur dans sa case, par exemple −3, 7/2 ou (1 + √5)/2." + FIN;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function ensembleSolutionsL(e: E): string {
  return e.solutions.length === 0 ? "\\varnothing" : `\\left\\{${e.solutions.map((s) => s.l).join("\\,;\\,")}\\right\\}`;
}

export function reponse(e: E, p: PhaseParametre): Frag[] {
  switch (p) {
    case "limites":
      return [lx(`f(${cL(e)})=${polyA(e.imagePoly)}`), tx(" et "), lx(`${limDroiteL(e)}=${polyA(e.droitePoly)}`)];
    case "equation":
      return [lx(equationL(e)), tx(", c'est-à-dire "), lx(equationReduiteL(e))];
    case "solutions":
      if (e.solutions.length === 0) return [tx("Aucune valeur de "), lx("a"), tx(" : "), lx("f"), tx(" n'est jamais continue en "), lx(cL(e)), tx(".")];
      return [lx(`a\\in ${ensembleSolutionsL(e)}`)];
  }
}

export const recap = reponse;

/** Pour les contrôles : la solution contient-elle une racine ? */
export { irrationnelles };
