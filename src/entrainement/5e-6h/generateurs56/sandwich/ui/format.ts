import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Borne, ExerciceSW } from "../index";
import { facteurBon, facteurL, fL, limitesBornes, mxL, trigL } from "../index";

/**
 * Couche C — textes de `56gen69` « Théorème du sandwich » : consignes, encadrements proposés, aides à deux
 * niveaux (théorème du cours, puis posé pour l'instance ; jamais la réponse), réponses. Source unique de
 * l'écran, du corrigé et du papier. Renvois « (cours, point 6) ».
 */

type E = ExerciceSW;
export type PhaseSW = "encadrement" | "limites" | "conclusion";
type P = PhaseSW;

export const COURS = "(cours, point 6)";

export const phases = (_e: E): P[] => ["encadrement", "limites", "conclusion"];
export const estChoix = (_e: E, p: P): boolean => p !== "limites";

/* --- écritures ------------------------------------------------------------------------------- */

export const pointL = (e: E): string => (e.sens > 0 ? "+\\infty" : e.sens < 0 ? "-\\infty" : `${e.a}`);
export const limL = (e: E): string => `\\lim\\limits_{x\\to ${pointL(e)}}`;
export const nomTrig = (e: E): string => (e.trig === "sin" ? "le sinus" : "le cosinus");
/** « pour tout x ≠ a », « pour tout x > 0 »… */
export function domaineL(e: E): string {
  if (e.variante === "reel") return `x\\neq ${e.a}`;
  if (e.variante === "comparaison") return "x\\in\\mathbb{R}";
  return e.sens > 0 ? "x>0" : "x<0";
}
export const encadrementL = (o: Borne): string => `${o.gauche}\\leq f(x)\\leq ${o.droite}`;
export const bonneBorne = (e: E): Borne => e.options.find((o) => o.id === e.bonne)!;
export const valL = (v: number): string => (v === Infinity ? "+\\infty" : v === -Infinity ? "-\\infty" : `${v}`);
/** « en 2 », « en +∞ » (fragments). */
export const enPoint = (e: E): Frag[] => [tx("en "), lx(pointL(e))];

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  return [tx("On cherche "), lx(`${limL(e)}f(x)`), tx(", avec "), lx(`{f(x)=${fL(e)}}`), tx(".")];
}

export function libelle(_e: E, p: P): string {
  return { encadrement: "Encadrement de f(x)", limites: "Limites des deux bornes", conclusion: "Conclusion" }[p];
}

export function consigne(e: E, p: P): Frag[] {
  const b = bonneBorne(e);
  switch (p) {
    case "encadrement":
      return [tx("On part de "), lx(`-1\\leq ${trigL(e)}\\leq 1`), tx(", vrai pour tout réel. Quel encadrement de f(x) obtiens-tu, pour tout "), lx(domaineL(e)), tx(" ?")];
    case "limites":
      return [tx("On note "), lx(`{g(x)=${b.gauche}}`), tx(" et "), lx(`{h(x)=${b.droite}}`), tx(". Calcule leurs limites "), ...enPoint(e), tx(".")];
    case "conclusion":
      return [tx("Que peux-tu conclure sur la limite de f "), ...enPoint(e), tx(" ?")];
  }
}

/* --- modes ----------------------------------------------------------------------------------- */

function optionsConclusion(e: E): OptionEcran[] {
  if (e.variante === "comparaison")
    return [
      { id: "plus", fragments: [tx("f tend vers "), lx("+\\infty"), tx(".")] },
      { id: "moins", fragments: [tx("f tend vers "), lx("-\\infty"), tx(".")] },
      { id: "zero", fragments: [tx("f tend vers 0.")] },
      { id: "rien", fragments: [tx(`On ne peut rien conclure : ${nomTrig(e)} oscille.`)] },
    ];
  return [
    { id: "commune", fragments: [tx("g et h ont la même limite : f a aussi cette limite (théorème du sandwich).")] },
    { id: "rien", fragments: [tx("g et h n'ont pas la même limite : cet encadrement ne permet pas de conclure.")] },
    { id: "nexiste", fragments: [tx(`${nomTrig(e) === "le sinus" ? "Le sinus" : "Le cosinus"} oscille : f n'a donc jamais de limite.`)] },
    { id: "moyenne", fragments: [tx("La limite de f est la moyenne des limites de g et de h.")] },
  ];
}

const RACCOURCIS = [
  { libelle: "+∞", texte: "+∞" },
  { libelle: "−∞", texte: "−∞" },
];

export function mode(e: E, p: P): ModeEcran {
  if (p === "encadrement") return { type: "choix", options: e.options.map((o) => ({ id: o.id, fragments: [lx(encadrementL(o))] })) };
  if (p === "conclusion") return { type: "choix", options: optionsConclusion(e) };
  const champ = (nom: string): ChampEcran => ({ label: `Limite de ${nom}`, labelLatex: `${limL(e)}${nom}(x)=`, placeholder: "un nombre, +∞ ou −∞", raccourcis: RACCOURCIS });
  return { type: "champs", champs: [champ("g"), champ("h")] };
}

export function bonneOption(e: E, p: P): string {
  if (p === "encadrement") return e.bonne;
  if (p === "conclusion") return e.variante === "comparaison" ? (e.m * e.sens > 0 ? "plus" : "moins") : e.concluant ? "commune" : "rien";
  return "";
}

/* --- aides ----------------------------------------------------------------------------------- */

/** |f(x) − b| = |k|·F·|T| (aide 2, corrigé). */
export function ecartL(e: E): string {
  const K = Math.abs(e.k);
  const T = `\\left|${trigL(e)}\\right|`;
  const coef = K === 1 ? "" : `${K}`;
  if (e.variante === "comparaison") return `|f(x)${e.m > 0 ? `-${mxL(e.m)}` : `+${mxL(-e.m)}`}|=${coef}${T}`;
  const fx = e.b === 0 ? "|f(x)|" : `|f(x)${e.b < 0 ? `+${-e.b}` : `-${e.b}`}|`;
  const fa = facteurBon(e);
  if (fa === "un") return `${fx}=${coef}${T}`;
  if (fa === "inverse" || fa === "inverseAbs") return `${fx}=\\dfrac{${coef}${T}}{|x|}`;
  return `${fx}=${coef}${facteurL(fa, e.a)}\\,${T}`;
}

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "encadrement":
      return { texte: [tx(`Multiplie les trois membres par un nombre positif (un carré, une valeur absolue, le coefficient sans son signe), puis ajoute ce qui reste dans f ${COURS}. Multiplier par un nombre négatif inverserait l'ordre.`)] };
    case "limites":
      return { texte: [tx(e.sens === 0 ? "Calcule la limite de chaque borne séparément, quand x tend vers a." : "Calcule la limite de chaque borne séparément, quand x devient très grand en valeur absolue.")] };
    case "conclusion":
      if (e.variante === "comparaison")
        return { texte: [tx(`Théorème de comparaison ${COURS} : une fonction plus grande qu'une fonction qui tend vers +∞ tend aussi vers +∞ ; plus petite qu'une fonction qui tend vers −∞, elle tend vers −∞.`)], latex: "f(x)\\geq g(x)\\ \\text{et}\\ \\lim g=+\\infty\\ \\Longrightarrow\\ \\lim f=+\\infty" };
      return { texte: [tx(`Théorème du sandwich ${COURS} : si f est coincée entre g et h, et si g et h ont la même limite L, alors f tend aussi vers L.`)], latex: "g(x)\\leq f(x)\\leq h(x)\\ \\text{et}\\ \\lim g=\\lim h=L\\ \\Longrightarrow\\ \\lim f=L" };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "encadrement":
      return { texte: [tx("Ici, "), lx(ecartL(e)), tx(" et "), lx(`\\left|${trigL(e)}\\right|\\leq 1`), tx(".")] };
    case "limites": {
      const fa = facteurBon(e);
      if (e.variante === "comparaison") return { texte: [tx("Ici, le terme "), lx(mxL(e.m)), tx(" l'emporte sur la constante : regarde son signe quand x tend vers "), lx(pointL(e)), tx(".")] };
      if (fa === "carre" || fa === "abs") return { texte: [tx("Ici, "), lx(facteurL(fa, e.a)), tx(" tend vers 0 quand x tend vers "), lx(`${e.a}`), tx(".")] };
      if (fa === "inverse" || fa === "inverseAbs") return { texte: [tx("Ici, "), lx(facteurL(fa, e.a)), tx(" tend vers 0 quand x tend vers "), lx(pointL(e)), tx(".")] };
      return { texte: [tx("Ici, les deux bornes sont des constantes : leur limite est leur valeur.")] };
    }
    case "conclusion":
      return { texte: [tx(e.variante === "comparaison" ? "Une seule borne sert : celle qui « pousse » f vers l'infini." : "Compare les deux limites trouvées à l'écran précédent.")] };
  }
}

export function messageIllisible(e: E, p: P): string {
  if (estChoix(e, p)) return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
  return "Écris un nombre (entier, fraction ou décimal à virgule), +∞ ou −∞ dans chaque case. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  const [lg, lh] = limitesBornes(e);
  switch (p) {
    case "encadrement":
      return [lx(encadrementL(bonneBorne(e))), tx(" pour tout "), lx(domaineL(e)), tx(".")];
    case "limites":
      return [lx(`${limL(e)}g(x)=${valL(lg)}`), tx(" et "), lx(`${limL(e)}h(x)=${valL(lh)}`), tx(".")];
    case "conclusion":
      if (e.variante === "comparaison") return [lx(`${limL(e)}f(x)=${valL(lg)}`), tx(" (théorème de comparaison).")];
      return e.concluant ? [lx(`${limL(e)}f(x)=${e.b}`), tx(" (théorème du sandwich).")] : [tx("On ne peut pas conclure : les deux bornes ont des limites différentes.")];
  }
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "encadrement") return "On multiplie −1 ≤ … ≤ 1 par un nombre positif, puis on ajoute le reste de f.";
  if (e.variante === "comparaison") return "Une borne qui tend vers l'infini suffit : f la suit.";
  return "Le sandwich ne conclut que si les deux bornes ont la même limite.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  const b = bonneBorne(e);
  return [lx(encadrementL(b)), tx(" ; "), ...reponse(e, "conclusion")];
}
