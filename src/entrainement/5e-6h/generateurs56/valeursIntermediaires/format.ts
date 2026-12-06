import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTVI } from "./index";
import { existe } from "./index";
import { coursPoint } from "../communContinuite";

/**
 * Couche C — textes de `56gen78` « Valeurs intermédiaires et Bolzano » (cours, point 5 ; continuité des polynômes :
 * point 3). Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceTVI;
export type PhaseTVI = "transformer" | "images" | "hypothese" | "signe" | "conclusion";
export const COURS_5 = coursPoint(5);
export const COURS_3 = coursPoint(3);

export const phasesTVI = (e: E): PhaseTVI[] => (e.variante === "bolzano" ? ["images", "hypothese", "signe", "conclusion"] : ["transformer", "images", "hypothese", "signe", "conclusion"]);

export const intervalleL = (e: E) => `[${e.a}\\,;\\,${e.b}]`;
export const ouvertL = (e: E) => `\\mathopen{]}${e.a}\\,;\\,${e.b}\\mathclose{[}`;
const kL = (k: number) => `${k}`;
/** « f(x)-5 », « f(x)+3 ». */
export const fMoinsK = (k: number) => `f(x)${k > 0 ? "-" : "+"}${Math.abs(k)}`;

export function donnees(e: E): Frag[] {
  if (e.variante === "valeurK") return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" et l'équation "), lx(`f(x)=${kL(e.k)}`), tx(" sur "), lx(intervalleL(e)), tx(".")];
  if (e.variante === "intersection") return [tx("On considère les fonctions "), lx(`f(x)=${e.fL}`), tx(" et "), lx(`g(x)=${e.gL}`), tx(", sur "), lx(intervalleL(e)), tx(".")];
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur l'intervalle "), lx(intervalleL(e)), tx(".")];
}

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "valeurK") return [...donnees(e), tx(" Cette équation a-t-elle une solution dans "), lx(ouvertL(e)), tx(" ?")];
  if (e.variante === "intersection") return [...donnees(e), tx(" Leurs graphiques se coupent-ils en un point d'abscisse comprise dans "), lx(ouvertL(e)), tx(" ?")];
  return [...donnees(e), tx(" A-t-elle un zéro dans "), lx(ouvertL(e)), tx(" ?")];
}

export function libelle(e: E, p: PhaseTVI): string {
  return { transformer: e.variante === "valeurK" ? "Se ramener à un zéro" : "La fonction différence", images: "Images aux bornes", hypothese: "Continuité sur l'intervalle", signe: "Signe du produit", conclusion: "Conclusion" }[p];
}

export function consigne(e: E, p: PhaseTVI): Frag[] {
  const n = e.nom;
  switch (p) {
    case "transformer":
      return e.variante === "valeurK"
        ? [tx("Pour étudier l'équation "), lx(`f(x)=${kL(e.k)}`), tx(", on cherche les zéros d'une fonction "), lx("g"), tx(". Laquelle ?")]
        : [tx("Les graphiques se coupent en "), lx("x=c"), tx(" quand "), lx("f(c)=g(c)"), tx(". On cherche les zéros d'une fonction "), lx("h"), tx(". Laquelle ?")];
    case "images":
      return [tx("Calcule "), lx(`${n}(${e.a})`), tx(" et "), lx(`${n}(${e.b})`), tx(".")];
    case "hypothese":
      return [tx("La fonction "), lx(n), tx(" est-elle continue sur "), lx(intervalleL(e)), tx(" ?")];
    case "signe":
      return [tx("Quel est le signe de "), lx(`${n}(${e.a})\\cdot ${n}(${e.b})`), tx(" ?")];
    case "conclusion":
      return [tx("Que permet d'affirmer le théorème de Bolzano ? Choisis ta réponse.")];
  }
}

export function optionsTransfo(e: E): OptionEcran[] {
  const k = e.k;
  const valeurK: Record<string, string> = { bonne: `g(x)=${fMoinsK(k)}`, zero: "g(x)=f(x)", plus: `g(x)=${fMoinsK(-k)}`, image: `g(x)=f(${k})` };
  const inter: Record<string, string> = { bonne: "h(x)=f(x)-g(x)", produit: "h(x)=f(x)\\cdot g(x)", somme: "h(x)=f(x)+g(x)", deux: "h(x)=\\dfrac{f(x)}{g(x)}" };
  const t = e.variante === "valeurK" ? valeurK : inter;
  return e.ordreTransfo.map((id) => ({ id, fragments: [lx(t[id])] }));
}

const OPTIONS_HYP = (e: E): OptionEcran[] => [
  { id: "oui", fragments: [tx("Oui, "), lx(e.nom), tx(" est continue sur "), lx(intervalleL(e)), tx(".")] },
  { id: "non", fragments: [tx("Non, "), lx(e.nom), tx(" n'est pas continue sur "), lx(intervalleL(e)), tx(".")] },
];
const OPTIONS_SIGNE = (e: E): OptionEcran[] => [
  { id: "neg", fragments: [lx(`${e.nom}(${e.a})\\cdot ${e.nom}(${e.b})<0`)] },
  { id: "pos", fragments: [lx(`${e.nom}(${e.a})\\cdot ${e.nom}(${e.b})>0`)] },
];

/** Ce qu'on affirme : « f(c) = 0 », « f(c) = 5 », « les graphiques se coupent en c ». */
function affirmation(e: E): Frag[] {
  if (e.variante === "valeurK") return [lx(`f(c)=${kL(e.k)}`)];
  if (e.variante === "intersection") return [lx("f(c)=g(c)"), tx(" (les graphiques se coupent)")];
  return [lx("f(c)=0")];
}
export function optionsConclusion(e: E): OptionEcran[] {
  const sol = e.variante === "valeurK" ? [tx("l'équation "), lx(`f(x)=${kL(e.k)}`)] : e.variante === "intersection" ? [tx("l'équation "), lx("f(x)=g(x)")] : [lx("f")];
  const mot = e.variante === "bolzano" ? " zéro" : " solution";
  const genre = e.variante === "bolzano" ? "aucun" : "aucune";
  return [
    { id: "existe", fragments: [tx("Il existe au moins un réel "), lx(`c\\in ${ouvertL(e)}`), tx(" tel que "), ...affirmation(e), tx(".")] },
    { id: "rien", fragments: [tx("Le théorème ne permet rien d'affirmer sur "), lx(ouvertL(e)), tx(".")] },
    { id: "aucun", fragments: [...sol, tx(` n'a ${genre}${mot} dans `), lx(ouvertL(e)), tx(".")] },
    { id: "unique", fragments: [...sol, tx(` a exactement ${e.variante === "bolzano" ? "un" : "une"}${mot} dans `), lx(ouvertL(e)), tx(".")] },
  ];
}

export function mode(e: E, p: PhaseTVI): ModeEcran {
  if (p === "transformer") return { type: "choix", options: optionsTransfo(e) };
  if (p === "hypothese") return { type: "choix", options: OPTIONS_HYP(e) };
  if (p === "signe") return { type: "choix", options: OPTIONS_SIGNE(e) };
  if (p === "conclusion") return { type: "choix", options: optionsConclusion(e) };
  const champs: ChampEcran[] = [e.a, e.b].map((x) => ({ label: `${e.nom}(${x})`, labelLatex: `${e.nom}(${x})=`, placeholder: "ex : 2,5" }));
  return { type: "champs", champs };
}

export function bonneOption(e: E, p: PhaseTVI): string {
  if (p === "transformer") return "bonne";
  if (p === "hypothese") return e.continue ? "oui" : "non";
  if (p === "signe") return e.ha * e.hb < 0 ? "neg" : "pos";
  return existe(e) ? "existe" : "rien";
}

export function explicationChoix(e: E, p: PhaseTVI): string {
  switch (p) {
    case "transformer":
      return e.variante === "valeurK" ? "f(x) = k revient à f(x) − k = 0 : on cherche les zéros de g(x) = f(x) − k." : "f(c) = g(c) revient à f(c) − g(c) = 0 : on cherche les zéros de h = f − g.";
    case "hypothese":
      return e.continue ? "C'est un polynôme : un polynôme est continu sur ℝ, donc sur tout intervalle." : e.forme === "quotient" ? `f n'est pas définie en ${e.d} (division par 0), qui est dans l'intervalle.`.replace("-", "−") : `Le graphique de f fait un saut en ${e.d} : f n'y est pas continue.`.replace("-", "−");
    case "signe":
      return "On multiplie les deux images : deux nombres de signes contraires donnent un produit négatif.";
    default:
      return existe(e) ? "Les deux hypothèses sont vérifiées : continuité sur [a ; b] et produit négatif." : "Une hypothèse manque : le théorème ne dit rien (il peut y avoir des zéros ou non).";
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseTVI): AideEcran {
  switch (p) {
    case "transformer":
      return { texte: [tx("Le théorème de Bolzano parle des zéros d'une fonction : passe tout dans un seul membre pour avoir « … = 0 ».")] };
    case "images":
      return { texte: [tx("Remplace "), lx("x"), tx(" par chaque borne dans l'expression de "), lx(e.nom), tx(". Attention aux puissances des nombres négatifs.")] };
    case "hypothese":
      return { texte: [tx(`Les polynômes sont partout continus ${COURS_3}. Une fonction n'est pas continue en un réel où elle n'est pas définie, ou où son graphique fait un saut.`)] };
    case "signe":
      return { texte: [tx("Le produit de deux nombres de même signe est positif ; de signes contraires, il est négatif.")] };
    case "conclusion":
      return {
        texte: [tx(`Théorème de Bolzano ${COURS_5} : si `), lx(e.nom), tx(" est continue sur "), lx("[a\\,;\\,b]"), tx(" et si "), lx(`${e.nom}(a)\\cdot ${e.nom}(b)<0`), tx(", alors il existe "), lx("c\\in\\mathopen{]}a\\,;\\,b\\mathclose{[}"), tx(" tel que "), lx(`${e.nom}(c)=0`), tx(".")],
      };
  }
}

export function aide2(e: E, p: PhaseTVI): AideEcran | null {
  switch (p) {
    case "transformer":
      return e.variante === "valeurK" ? { texte: [tx("Ici, retire "), lx(kL(e.k)), tx(" des deux côtés de "), lx(`f(x)=${kL(e.k)}`), tx(".")] } : { texte: [tx("Ici, retire "), lx("g(c)"), tx(" des deux côtés de "), lx("f(c)=g(c)"), tx(".")] };
    case "images":
      return e.variante === "bolzano" ? { texte: [tx("Ici, calcule "), lx(`f(${e.a})`), tx(" avec "), lx(`f(x)=${e.fL}`), tx(".")] } : { texte: [tx("Ici, "), lx(`${e.nom}(x)=${e.hL}`), tx(" : remplace "), lx("x"), tx(" par "), lx(`${e.a}`), tx(", puis par "), lx(`${e.b}`), tx(".")] };
    case "hypothese":
      return e.forme === "quotient"
        ? { texte: [tx("Ici, regarde le dénominateur : s'annule-t-il entre "), lx(`${e.a}`), tx(" et "), lx(`${e.b}`), tx(" ?")] }
        : e.forme === "saut"
          ? { texte: [tx("Ici, compare les deux lignes de la définition en "), lx(`x=${e.d}`), tx(" : les valeurs se rejoignent-elles ?")] }
          : { texte: [tx("Ici, de quel type de fonction s'agit-il ?")] };
    case "signe":
      return { texte: [tx("Ici, reprends "), lx(`${e.nom}(${e.a})`), tx(" et "), lx(`${e.nom}(${e.b})`), tx(" de l'écran des images.")] };
    case "conclusion":
      return { texte: [tx("Ici, relis tes deux réponses précédentes : les deux hypothèses du théorème sont-elles vérifiées ? Le théorème ne dit jamais combien il y a de zéros.")] };
  }
}

export function messageIllisible(_e: E, p: PhaseTVI): string {
  return p === "images" ? MESSAGES_56.nombre : "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseTVI): Frag[] {
  switch (p) {
    case "transformer":
      return e.variante === "valeurK" ? [lx(`g(x)=${fMoinsK(e.k)}=${e.hL}`)] : [lx(`h(x)=f(x)-g(x)=${e.hL}`)];
    case "images":
      return [lx(`${e.nom}(${e.a})=${e.ha}`), tx(" et "), lx(`${e.nom}(${e.b})=${e.hb}`)];
    case "hypothese":
      return OPTIONS_HYP(e).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "signe":
      return OPTIONS_SIGNE(e).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "conclusion":
      return optionsConclusion(e).find((o) => o.id === bonneOption(e, p))!.fragments;
  }
}

export const recap = reponse;
