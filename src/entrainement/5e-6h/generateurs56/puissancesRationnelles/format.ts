import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Affirmation, ExercicePuissances } from "./index";
import { expL, nbFr, puissanceDeX, radicalDeX } from "./index";
import { coursPoint } from "../communDerivees56";
import { fr56 } from "../../commun56/fraction56";

/**
 * Couche C — textes de `56gen102` « Puissances à exposant rationnel et radicaux » (cours, point 3). Source unique de
 * l'écran, des aides, du corrigé et du papier.
 */

type E = ExercicePuissances;
export type PhasePuissances = "exposant" | "valeur" | "versPuissance" | "versRadical" | "derivee" | "vf1" | "vf2";
export const COURS_3 = coursPoint(3);
const FIN = " Cette saisie ne compte pas comme une tentative.";

export function phasesPuissances(e: E): PhasePuissances[] {
  switch (e.variante) {
    case "calculer":
      return ["exposant", "valeur"];
    case "ecrire":
      return ["versPuissance", "versRadical"];
    case "deriver":
      return ["exposant", "derivee"];
    case "vraiFaux":
      return ["vf1", "vf2"];
  }
}

const sL = (e: E) => `g(x)=x^{${expL(e.ecrire!.s)}}`;
export const affirmationDe = (e: E, p: PhasePuissances): Affirmation => e.affirmations![p === "vf1" ? 0 : 1];
const pourToutT = (_a: Affirmation) => "Pour tout réel ";
const pourToutL = (a: Affirmation) => (a.pourTout === "reel" ? "a" : "a>0");

export function consigneGenerale(e: E): Frag[] {
  switch (e.variante) {
    case "calculer":
      return [tx("On considère le nombre "), lx(`A=${e.calcul!.AL}`), tx(".")];
    case "ecrire":
      return [tx("Pour "), lx("x>0"), tx(", on considère "), lx(`f(x)=${e.ecrire!.fL}`), tx(" et "), lx(sL(e)), tx(".")];
    case "deriver":
      return [tx("Pour "), lx("x>0"), tx(", on considère la fonction "), lx(`f(x)=${e.deriver!.fL}`), tx(".")];
    case "vraiFaux":
      return [tx("Voici deux égalités. Pour chacune, dis si elle est vraie ou fausse.")];
  }
}

export function libelle(e: E, p: PhasePuissances): string {
  if (p === "exposant") return e.variante === "calculer" ? "Une seule puissance" : "Écrire f(x) avec une puissance";
  return { valeur: "La valeur de A", versPuissance: "Radical → puissance", versRadical: "Puissance → radical", derivee: "La dérivée", vf1: "Première égalité", vf2: "Seconde égalité", exposant: "" }[p];
}

export function consigne(e: E, p: PhasePuissances): Frag[] {
  switch (p) {
    case "exposant":
      if (e.variante === "calculer") return [tx("Écris "), lx("A"), tx(" comme une seule puissance de "), lx(`${e.calcul!.k}`), tx(" : donne l'exposant "), lx("r"), tx(" tel que "), lx(`A=${e.calcul!.k}^{r}`), tx(".")];
      return [tx("Écris "), lx("f(x)"), tx(" sous la forme "), lx(`${e.deriver!.c === 1 ? "" : e.deriver!.c === -1 ? "-" : e.deriver!.c}x^{r}`), tx(" : donne l'exposant "), lx("r"), tx(".")];
    case "valeur":
      return [tx("Calcule la valeur exacte de "), lx("A"), tx(" (un entier ou une fraction).")];
    case "versPuissance":
      return [tx("Écris "), lx("f(x)"), tx(" sous la forme "), lx("x^{r}"), tx(" : donne l'exposant "), lx("r"), tx(".")];
    case "versRadical":
      return [tx("Écris "), lx("g(x)"), tx(" avec un radical (une racine), sans exposant fractionnaire.")];
    case "derivee":
      return [tx("Calcule "), lx("f'(x)"), tx(".")];
    case "vf1":
    case "vf2": {
      const a = affirmationDe(e, p);
      return [tx(pourToutT(a)), lx(pourToutL(a)), tx(", on a "), lx(a.egaliteL), tx(". Vrai ou faux ?")];
    }
  }
}

export const OPTIONS_VF: OptionEcran[] = [
  { id: "vrai", fragments: [tx("Vrai")] },
  { id: "faux", fragments: [tx("Faux")] },
];

export function champs(_e: E, p: PhasePuissances): ChampEcran[] {
  switch (p) {
    case "exposant":
    case "versPuissance":
      return [{ label: "exposant r", labelLatex: "r=", placeholder: "ex : 13/17" }];
    case "valeur":
      return [{ label: "A", labelLatex: "A=", placeholder: "ex : 7/9" }];
    case "versRadical":
      return [{ label: "g(x)", labelLatex: "g(x)=", placeholder: "ex : 9∛(x^8) ou 9cbrt(x^8)", apercu: true, aideSaisie: "Saisie : sqrt(…) ou √ pour la racine carrée, cbrt(…) ou ∛ pour la racine cubique, rac4(…) ou ∜ pour la racine quatrième, rac5(…) pour la racine cinquième, ^ pour une puissance." }];
    case "derivee":
      return [{ label: "f'(x)", labelLatex: "f'(x)=", placeholder: "ex : 5x^(3/7) − 1", apercu: true, aideSaisie: "Saisie : x^(2/3) pour une puissance à exposant fractionnaire (avec les parenthèses), sqrt(…) ou √, cbrt(…) ou ∛, rac5(…) pour la racine cinquième." }];
    default:
      return [];
  }
}

export function mode(e: E, p: PhasePuissances): ModeEcran {
  if (p === "vf1" || p === "vf2") return { type: "choix", options: OPTIONS_VF };
  return { type: "champs", champs: champs(e, p) };
}

export function bonneOption(e: E, p: PhasePuissances): string {
  return affirmationDe(e, p).vrai ? "vrai" : "faux";
}

export function explicationChoix(e: E, p: PhasePuissances): string {
  return affirmationDe(e, p).justifT;
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const DEF = (): AideEcran => ({ texte: [tx(`Définition ${COURS_3} : pour `), lx("a>0"), tx(", "), lx("a^{\\frac{m}{n}}=\\sqrt[n]{a^{m}}"), tx(".")] });

export function aide1(e: E, p: PhasePuissances): AideEcran {
  switch (p) {
    case "exposant":
      if (e.variante === "calculer") return { texte: [tx("Écris chaque nombre comme une puissance de "), lx(`${e.calcul!.k}`), tx(", puis utilise les règles des puissances :")], latex: "a^{p}\\cdot a^{q}=a^{p+q}\\qquad \\left(a^{p}\\right)^{q}=a^{pq}\\qquad \\dfrac{1}{a^{p}}=a^{-p}" };
      return DEF();
    case "valeur":
      return { texte: [tx("Un exposant entier positif : on multiplie. Un exposant négatif : on prend l'inverse.")], latex: "a^{-p}=\\dfrac{1}{a^{p}}" };
    case "versPuissance":
      return { ...DEF(), latex: "x^{p}\\cdot x^{q}=x^{p+q}\\qquad \\left(x^{p}\\right)^{q}=x^{pq}\\qquad \\dfrac{1}{x^{p}}=x^{-p}" };
    case "versRadical":
      return DEF();
    case "derivee":
      return { texte: [tx(`Pour tout exposant rationnel `), lx("r"), tx(` ${COURS_3} :`)], latex: "\\left(x^{r}\\right)'=r\\,x^{r-1}\\qquad (c\\,u)'=c\\,u'" };
    case "vf1":
    case "vf2": {
      const a = affirmationDe(e, p);
      if (a.theme === "valeurAbsolue") return { texte: [tx("Essaie un nombre négatif, par exemple "), lx("a=-2"), tx(".")] };
      if (a.theme === "inverse") return { texte: [tx("Rappel :")], latex: "a^{-p}=\\dfrac{1}{a^{p}}" };
      return { texte: [tx("Écris les deux membres comme une puissance de "), lx("a"), tx(", puis compare les exposants.")] };
    }
  }
}

export function aide2(e: E, p: PhasePuissances): AideEcran | null {
  switch (p) {
    case "exposant":
      if (e.variante === "calculer") return { texte: [tx("Ici, commence par la première ligne :")], latex: e.calcul!.lignes[0][0] };
      return { texte: [tx("Ici, "), lx(`\\sqrt[${e.deriver!.n}]{x^{${e.deriver!.m}}}=x^{${expL(fr56(e.deriver!.m, e.deriver!.n))}}`), tx(e.deriver!.forme === "inverse" ? ", puis l'inverse change le signe de l'exposant." : e.deriver!.forme === "produit" ? ", puis additionne les exposants." : ".")] };
    case "valeur":
      return { texte: [tx("Ici, calcule "), lx(`${e.calcul!.k}^{${e.calcul!.r}}`), tx(".")] };
    case "versPuissance":
      return { texte: [tx("Ici, commence par :")], latex: e.ecrire!.lignes[0][0] };
    case "versRadical": {
      const s = e.ecrire!.s;
      return { texte: [tx("Ici, le dénominateur "), lx(`${s.d}`), tx(" de l'exposant est l'indice de la racine"), tx(s.n < 0 ? ", et le signe « − » donne un inverse." : ".")] };
    }
    case "derivee": {
      const d = e.deriver!;
      return { texte: [tx("Ici, "), lx(`f(x)=${puissanceDeX(d.r, d.coef)}`), tx(" : multiplie par l'exposant "), lx(expL(d.r)), tx(", puis diminue l'exposant de 1.")] };
    }
    default:
      return null;
  }
}

export function messageIllisible(_e: E, p: PhasePuissances): string {
  if (p === "exposant" || p === "versPuissance") return "Exposant non reconnu : écris un nombre, par exemple −2, 7/3 ou 0,5." + FIN;
  if (p === "valeur") return MESSAGES_56.nombre;
  if (p === "versRadical" || p === "derivee") return "Expression non reconnue : vérifie les parenthèses, les signes et la place de x (par exemple 3x^(2/5), ∛(x^2) ou cbrt(x^2))." + FIN;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhasePuissances): Frag[] {
  switch (p) {
    case "exposant":
      if (e.variante === "calculer") return [lx(`A=${e.calcul!.k}^{${e.calcul!.r}}`), tx(", donc "), lx(`r=${e.calcul!.r}`)];
      return [lx(`f(x)=${puissanceDeX(e.deriver!.r, e.deriver!.coef)}`), tx(", donc "), lx(`r=${nbFr(e.deriver!.r)}`)];
    case "valeur":
      return [lx(`A=${e.calcul!.k}^{${e.calcul!.r}}=${nbFr(e.calcul!.valeur)}`)];
    case "versPuissance":
      return [lx(`f(x)=x^{${expL(e.ecrire!.r)}}`), tx(", donc "), lx(`r=${nbFr(e.ecrire!.r)}`)];
    case "versRadical":
      return [lx(`g(x)=${radicalDeX(e.ecrire!.s)}`)];
    case "derivee": {
      const d = e.deriver!;
      return [lx(`f'(x)=${puissanceDeX(d.rD, d.coefD)}=${radicalDeX(d.rD, d.coefD)}`)];
    }
    case "vf1":
    case "vf2": {
      const a = affirmationDe(e, p);
      return [tx(a.vrai ? "Vrai : " : "Faux : "), lx(a.justifL)];
    }
  }
}

export const recap = reponse;
