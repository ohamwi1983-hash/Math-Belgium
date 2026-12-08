import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { FIN, coursPoint, radL } from "../communEquationsTrigo";
import { MESSAGE_SERIE, champSeries, serieL } from "../communEquationsTrigo/series";
import type { ExerciceACB } from "./index";

/**
 * Couche C — textes de `56gen124` « a·cos x + b·sin x = c » (cours, point 6). Source unique de l'écran, des aides, du
 * corrigé et du papier. Quatre écrans : r, θ, l'équation r sin(x + θ) = c (choix), les solutions (séries comme 5gen10).
 */

type E = ExerciceACB;
export type PhaseACB = "r" | "theta" | "equation" | "solutions";
export const COURS_6 = coursPoint(6);

export const phasesACB = (_e: E): PhaseACB[] => ["r", "theta", "equation", "solutions"];

export const aL = (e: E) => radL(e.a);
export const bL = (e: E) => radL(e.b);
/** Nombre entre parenthèses s'il est négatif ou a une racine (dans un carré, un produit). */
const parL = (l: string) => (l.startsWith("-") ? `(${l})` : l);
const carreL = (l: string) => (l.includes("\\sqrt") || l.startsWith("-") ? `\\left(${l}\\right)^{2}` : `${l}^{2}`);

export function consigneGenerale(e: E): Frag[] {
  return [tx("On veut résoudre dans "), lx("\\mathbb{R}"), tx(" l'équation "), lx(e.equationL), tx(".")];
}

export function libelle(_e: E, p: PhaseACB): string {
  return { r: "Le nombre r", theta: "L'angle θ", equation: "L'équation en sin(x + θ)", solutions: "Les solutions" }[p];
}

export function consigne(e: E, p: PhaseACB): Frag[] {
  switch (p) {
    case "r":
      return [tx("Écris le premier membre sous la forme "), lx("r\\sin(x+\\theta)"), tx(". Calcule d'abord "), lx("r=\\sqrt{a^{2}+b^{2}}"), tx(", avec "), lx(`a=${aL(e)}`), tx(" (coefficient de "), lx("\\cos x"), tx(") et "), lx(`b=${bL(e)}`), tx(" (coefficient de "), lx("\\sin x"), tx(") (valeur exacte).")];
    case "theta":
      return [tx("Détermine l'angle "), lx("\\theta"), tx(" tel que "), lx(`\\sin\\theta=\\dfrac{a}{r}`), tx(" et "), lx(`\\cos\\theta=\\dfrac{b}{r}`), tx(" (en radians, dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(" ; valeur exacte si c'est un angle remarquable, sinon arrondie au centième).")];
    case "equation":
      return [tx("Quelle équation est équivalente à l'équation de départ ? Choisis ta réponse.")];
    case "solutions":
      return [tx("Résous l'équation dans "), lx("\\mathbb{R}"), tx(" : écris chaque série de solutions ("), lx("k"), tx(" entier ; valeurs exactes si possible, sinon arrondies au centième).")];
  }
}

export function mode(e: E, p: PhaseACB): ModeEcran {
  switch (p) {
    case "r":
      return { type: "champs", champs: [{ label: "r", labelLatex: "r=", placeholder: "ex : 3√7 ou 3sqrt(7)" }] };
    case "theta":
      return { type: "champs", champs: [{ label: "θ", labelLatex: "\\theta=", unite: "radians", placeholder: "ex : 2π/5 (ou 2pi/5) ou 1,26" }] };
    case "equation":
      return { type: "choix", options: e.optionsEquation };
    case "solutions":
      return { type: "champs", champs: [champSeries()] };
  }
}

export const bonneOption = (_e: E, _p: PhaseACB) => "juste";
export const explicationChoix = (_e: E, _p: PhaseACB) =>
  "a cos x + b sin x = r sin x cos θ + r cos x sin θ = r sin(x + θ) : le premier membre devient r sin(x + θ), avec r (pas r²) devant.";

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(_e: E, p: PhaseACB): AideEcran {
  switch (p) {
    case "r":
      return { texte: [tx(`Dans le triangle rectangle de côtés a et b ${COURS_6}, l'hypoténuse r vaut :`)], latex: "r=\\sqrt{a^{2}+b^{2}}" };
    case "theta":
      return { texte: [tx("On veut "), lx("r\\sin(x+\\theta)=r\\sin x\\cos\\theta+r\\cos x\\sin\\theta"), tx(". En identifiant avec "), lx("a\\cos x+b\\sin x"), tx(" :")], latex: "\\sin\\theta=\\dfrac{a}{r}\\qquad\\cos\\theta=\\dfrac{b}{r}\\qquad\\tan\\theta=\\dfrac{a}{b}" };
    case "equation":
      return { texte: [tx("Remplace le premier membre par "), lx("r\\sin(x+\\theta)"), tx(" avec les valeurs de "), lx("r"), tx(" et de "), lx("\\theta"), tx(" trouvées.")] };
    case "solutions":
      return { texte: [tx("Divise par "), lx("r"), tx(". Une équation "), lx("\\sin X=s"), tx(" n'a de solution que si "), lx("-1\\leqslant s\\leqslant 1"), tx(", c'est-à-dire si "), lx("c^{2}\\leqslant a^{2}+b^{2}"), tx(". Ses solutions :")], latex: "X=\\alpha+2k\\pi\\quad\\text{ou}\\quad X=\\pi-\\alpha+2k\\pi" };
  }
}

export function aide2(e: E, p: PhaseACB): AideEcran | null {
  switch (p) {
    case "r":
      return { texte: [tx("Ici, "), lx(`r=\\sqrt{${carreL(aL(e))}+${carreL(bL(e))}}`), tx(". Simplifie la racine si c'est possible.")] };
    case "theta":
      return {
        texte: [
          lx(`\\sin\\theta=\\dfrac{${aL(e)}}{${e.rL}}`),
          tx(" et "),
          lx(`\\cos\\theta=\\dfrac{${bL(e)}}{${e.rL}}`),
          tx(`. Le sinus est ${e.aV > 0 ? "positif" : "négatif"} et le cosinus ${e.bV > 0 ? "positif" : "négatif"} : θ est dans le ${quadrant(e)} quadrant.${e.exact ? "" : " À la calculatrice (mode Radian), pars de tan θ = a ⁄ b, puis ajoute ou retire π si le quadrant ne convient pas."}`),
        ],
      };
    case "equation":
      return { texte: [tx("Ici, "), lx(`r=${e.rL}`), tx(" et "), lx(`\\theta${e.exact ? "=" : "\\approx"}${e.thetaL}`), tx(". Le second membre ne change pas.")] };
    case "solutions":
      return {
        texte: [
          tx("Ici, "),
          lx(`\\sin(x+\\theta)=\\dfrac{${radL(e.c)}}{${e.rL}}`),
          tx(e.aucune ? ". Compare ce nombre à 1 et à −1." : ". Écris les deux séries pour x + θ, puis retranche θ."),
        ],
      };
  }
}

function quadrant(e: E): string {
  if (e.aV > 0) return e.bV > 0 ? "premier" : "deuxième";
  return e.bV > 0 ? "quatrième" : "troisième";
}

export function messageIllisible(_e: E, p: PhaseACB): string {
  switch (p) {
    case "r":
      return "Nombre non reconnu : écris un nombre exact, par exemple 3√7 (ou 3sqrt(7)) ou 5." + FIN;
    case "theta":
      return "Nombre non reconnu : écris un angle en radians, par exemple 5π/6 (ou 5pi/6) ou 2,62." + FIN;
    case "solutions":
      return MESSAGE_SERIE;
    default:
      return "";
  }
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export const solutionsL = (e: E): string =>
  e.aucune ? "S=\\varnothing" : `S=\\left\\{${e.series.map((s) => serieL(s.cL, "2\\pi")).join("\\,;\\,")}\\;\\middle|\\;k\\in\\mathbb{Z}\\right\\}`;

export function reponse(e: E, p: PhaseACB): Frag[] {
  switch (p) {
    case "r":
      return [lx(`r=\\sqrt{${e.r2}}${e.rL === `\\sqrt{${e.r2}}` ? "" : `=${e.rL}`}`)];
    case "theta":
      return [lx(`\\theta${e.exact ? "=" : "\\approx"}${e.thetaL}`)];
    case "equation":
      return [lx(e.equationRL)];
    case "solutions":
      return e.aucune ? [tx("Aucune solution : "), lx(solutionsL(e))] : [lx(e.exact ? solutionsL(e) : solutionsL(e).replace("S=", "S\\approx"))];
  }
}
export const recap = reponse;

/** Pour le corrigé : produit des côtés (vérifié en KaTeX). */
export const parenL = parL;
