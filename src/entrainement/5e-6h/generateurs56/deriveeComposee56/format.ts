import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceComposee } from "./index";
import { coursPoint } from "../communDerivees56";

/**
 * Couche C — textes de `56gen103` « Dériver une composée » (cours, point 5 ; dérivées usuelles : point 3). Source unique
 * de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceComposee;
export type PhaseComposee = "decomposer" | "deriveeU" | "deriveeG" | "derivee";
export const COURS_5 = coursPoint(5);
export const COURS_3 = coursPoint(3);
const FIN = " Cette saisie ne compte pas comme une tentative.";
const SAISIE = "Saisie : sin(…), cos(…), tan(…) (angles en radians), sin^2(x) pour (sin x)², sqrt(…) ou √, cbrt(…) ou ∛, ^ pour une puissance.";

export const phasesComposee = (_e: E): PhaseComposee[] => ["decomposer", "deriveeU", "deriveeG", "derivee"];

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(". On écrit "), lx("f(x)=g\\big(u(x)\\big)"), tx(", puis on la dérive avec la règle de la chaîne.")];
}

export function libelle(_e: E, p: PhaseComposee): string {
  return { decomposer: "Décomposer f", deriveeU: "Dérivée de la fonction intérieure", deriveeG: "Dérivée de la fonction extérieure", derivee: "La dérivée de f" }[p];
}

export function consigne(e: E, p: PhaseComposee): Frag[] {
  switch (p) {
    case "decomposer":
      return [tx("Décompose "), lx("f"), tx(" : écris la fonction intérieure "), lx("u(x)"), tx(" (calculée en premier) et la fonction extérieure "), lx("g(u)"), tx(", pour que "), lx("f(x)=g\\big(u(x)\\big)"), tx(".")];
    case "deriveeU":
      return [tx("Calcule "), lx("u'(x)"), tx(", avec "), lx(`u(x)=${e.uL}`), tx(".")];
    case "deriveeG":
      return [tx("Calcule "), lx("g'(u)"), tx(", avec "), lx(`g(u)=${e.gL}`), tx(".")];
    case "derivee":
      return [tx("Calcule "), lx("f'(x)"), tx(" avec la règle de la chaîne.")];
  }
}

export function champs(_e: E, p: PhaseComposee): ChampEcran[] {
  switch (p) {
    case "decomposer":
      return [
        { label: "u(x)", labelLatex: "u(x)=", placeholder: "ex : 7x − 11", apercu: true },
        { label: "g(u)", labelLatex: "g(u)=", placeholder: "ex : 9u^8", apercu: true, aideSaisie: "Écris g avec la lettre u (pas de x). " + SAISIE },
      ];
    case "deriveeU":
      return [{ label: "u'(x)", labelLatex: "u'(x)=", placeholder: "ex : 7x^6 − 11", apercu: true, aideSaisie: SAISIE }];
    case "deriveeG":
      return [{ label: "g'(u)", labelLatex: "g'(u)=", placeholder: "ex : 9u^8 − 1", apercu: true, aideSaisie: "Écris g′ avec la lettre u. " + SAISIE }];
    case "derivee":
      return [{ label: "f'(x)", labelLatex: "f'(x)=", placeholder: "ex : 6x^5 − sin(x)", apercu: true, aideSaisie: SAISIE }];
  }
}

export const mode = (e: E, p: PhaseComposee): ModeEcran => ({ type: "champs", champs: champs(e, p) });

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const TABLE_G: Record<ExerciceComposee["exterieure"], string> = {
  puissance: "\\left(u^{n}\\right)'=n\\,u^{n-1}",
  inverse: "\\left(u^{r}\\right)'=r\\,u^{r-1}\\ \\text{ (}r\\text{ négatif)}",
  racine: "\\left(\\sqrt{u}\\right)'=\\dfrac{1}{2\\sqrt{u}}",
  racineCubique: "\\left(\\sqrt[3]{u}\\right)'=\\left(u^{\\frac{1}{3}}\\right)'=\\dfrac{1}{3}u^{-\\frac{2}{3}}",
  sin: "(\\sin u)'=\\cos u",
  cos: "(\\cos u)'=-\\sin u",
  tan: "(\\tan u)'=\\dfrac{1}{\\cos^{2}u}",
};

export function aide1(e: E, p: PhaseComposee): AideEcran {
  switch (p) {
    case "decomposer":
      return { texte: [tx("Pour calculer "), lx("f(x)"), tx(" avec une calculatrice, quelle touche presses-tu en dernier ? C'est la fonction extérieure "), lx("g"), tx(". Ce qu'elle reçoit, c'est "), lx("u(x)"), tx(".")] };
    case "deriveeU":
      return { texte: [tx(`Utilise les dérivées usuelles et les règles de calcul ${COURS_3}.`)] };
    case "deriveeG":
      return { texte: [tx(`Dérivée usuelle ${COURS_3}, avec la lettre `), lx("u"), tx(" à la place de "), lx("x"), tx(" :")], latex: TABLE_G[e.exterieure] };
    case "derivee":
      return { texte: [tx(`Règle de la chaîne ${COURS_5} :`)], latex: "f'(x)=g'\\big(u(x)\\big)\\cdot u'(x)" };
  }
}

export function aide2(e: E, p: PhaseComposee): AideEcran | null {
  switch (p) {
    case "decomposer":
      return { texte: [tx("Ici, regarde ce qui est « à l'intérieur » : la parenthèse, la racine ou l'argument de la fonction trigonométrique.")] };
    case "deriveeU":
      return e.gabarit === "T-sin2" || e.gabarit === "T-cos3" || e.gabarit === "M-cbrtSin"
        ? { texte: [tx("Ici, "), lx("u"), tx(" est elle-même une composée : dérive la fonction trigonométrique, puis multiplie par la dérivée de son argument.")] }
        : { texte: [tx("Ici, dérive "), lx(e.uL), tx(" terme par terme (ou avec la règle du quotient).")] };
    case "deriveeG":
      return { texte: [tx("Ici, "), lx(`g(u)=${e.gL}`), tx(" : applique la formule en gardant la lettre "), lx("u"), tx(".")] };
    case "derivee":
      return { texte: [tx("Ici, remplace "), lx("u"), tx(" par "), lx(e.uL), tx(" dans "), lx(`g'(u)=${e.gpL}`), tx(", puis multiplie par "), lx(`u'(x)=${e.upL}`), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseComposee): string {
  if (p === "deriveeG") return "Expression non reconnue : écris une expression en u, par exemple 4u^3 ou cos(u) ; vérifie les parenthèses." + FIN;
  if (p === "decomposer") return "Expression non reconnue : écris u(x) avec la lettre x et g(u) avec la lettre u, par exemple 3x + 1 et sqrt(u) ; vérifie les parenthèses." + FIN;
  return "Expression non reconnue : vérifie les parenthèses, les signes et la place de x (par exemple 3cos(2x) ou 1/(2sqrt(x)))." + FIN;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseComposee): Frag[] {
  switch (p) {
    case "decomposer":
      return [lx(`u(x)=${e.uL}`), tx(" et "), lx(`g(u)=${e.gL}`)];
    case "deriveeU":
      return [lx(`u'(x)=${e.upL}`)];
    case "deriveeG":
      return [lx(`g'(u)=${e.gpL}`)];
    case "derivee":
      return [lx(`f'(x)=${e.brutL}=${e.fpL}`)];
  }
}

export const recap = reponse;
