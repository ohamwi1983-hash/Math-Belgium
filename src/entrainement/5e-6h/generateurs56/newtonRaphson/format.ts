import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { nbL } from "../../commun56/lecture56";
import { AIDE_SAISIE_EXPRESSION, FIN, MESSAGE_EXPRESSION, coursPoint } from "../communApplicationsDerivees";
import type { ExerciceNewton } from "./index";

/**
 * Couche C — textes de `56gen107` « Méthode de Newton-Raphson » (cours, point 13). Calculatrice Casio Graph Math+ (mode
 * radian pour la trigonométrie, touche Ans). Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceNewton;
export type PhaseNewton = "derivee" | "formule" | "x2" | "x3" | "zero" | "conclusion";
export const COURS_13 = coursPoint(13);
export const NOMBRE_PUCES = 5;

export const phasesNewton = (e: E): PhaseNewton[] => ["derivee", "formule", "x2", "x3", e.cycle ? "conclusion" : "zero"];

/** Nombre au millionième (« 2,127197 ») ; entier tel quel. */
export const n6 = (x: number) => nbL(x, 6);
export const n4 = (x: number) => nbL(x, 4);
/** « = » si la valeur s'écrit exactement avec six décimales, sinon « ≈ ». */
export const egal6 = (x: number) => (Math.abs(x - Number(x.toFixed(6))) < 1e-12 ? "=" : "\\approx ");
const xi = (i: number) => `x_{${i}}`;

export function consigneGenerale(e: E): Frag[] {
  return [tx("On cherche un zéro de la fonction "), lx(`f(x)=${e.fL}`), tx(" par la méthode de Newton-Raphson, en partant de "), lx(`x_{1}=${n6(e.x1)}`), tx(e.trig ? " (angles en radians)." : ".")];
}

export function libelle(_e: E, p: PhaseNewton): string {
  return { derivee: "La dérivée", formule: "La formule", x2: "Calcul de x₂", x3: "Calcul de x₃", zero: "Le zéro", conclusion: "Conclusion" }[p];
}

export function consigne(e: E, p: PhaseNewton): Frag[] {
  switch (p) {
    case "derivee":
      return [tx("Calcule la dérivée "), lx("f'(x)"), tx(".")];
    case "formule":
      return [tx("La tangente au graphique de "), lx("f"), tx(" au point d'abscisse "), lx("x_{n}"), tx(" coupe l'axe des abscisses en "), lx("x_{n+1}"), tx(". Quelle formule donne "), lx("x_{n+1}"), tx(" ? Choisis ta réponse.")];
    case "x2":
      return [tx("Calcule "), lx("x_{2}"), tx(" à partir de "), lx(`x_{1}=${n6(e.x1)}`), tx(e.trig ? " (arrondis au millionième ; calculatrice en mode radian)." : " (arrondis au millionième).")];
    case "x3":
      return [tx("Calcule "), lx("x_{3}"), tx(" à partir de "), lx("x_{2}"), tx(" (arrondis au millionième).")];
    case "zero":
      return [tx("Continue avec ta calculatrice jusqu'à ce que deux valeurs successives aient les mêmes quatre premières décimales. Donne le zéro de "), lx("f"), tx(" à "), lx("10^{-4}"), tx(" près.")];
    case "conclusion":
      return [tx("Compare "), lx("x_{3}"), tx(" à "), lx("x_{1}"), tx(". Que peux-tu conclure ? Choisis ta réponse.")];
  }
}

export const OPTIONS_FORMULE: OptionEcran[] = [
  { id: "juste", fragments: [lx("x_{n+1}=x_{n}-\\dfrac{f(x_{n})}{f'(x_{n})}")] },
  { id: "inverse", fragments: [lx("x_{n+1}=x_{n}-\\dfrac{f'(x_{n})}{f(x_{n})}")] },
  { id: "signe", fragments: [lx("x_{n+1}=x_{n}+\\dfrac{f(x_{n})}{f'(x_{n})}")] },
  { id: "produit", fragments: [lx("x_{n+1}=x_{n}-f'(x_{n})\\cdot f(x_{n})")] },
];

export const OPTIONS_CONCLUSION = (e: E): OptionEcran[] => [
  { id: "continuer", fragments: [tx("La suite s'approche d'un zéro : il suffit de continuer les calculs.")] },
  { id: "zeroX1", fragments: [tx("Le nombre "), lx(n6(e.x1)), tx(" est un zéro de "), lx("f"), tx(".")] },
  { id: "tourne", fragments: [tx("La suite revient à "), lx("x_{1}"), tx(" : elle tourne en rond. Depuis ce départ, la méthode ne trouve pas le zéro.")] },
  { id: "aucun", fragments: [lx("f"), tx(" n'a aucun zéro.")] },
];

export function mode(e: E, p: PhaseNewton): ModeEcran {
  if (p === "formule") return { type: "choix", options: OPTIONS_FORMULE };
  if (p === "conclusion") return { type: "choix", options: OPTIONS_CONCLUSION(e) };
  return { type: "champs", champs: champs(p) };
}

function champs(p: PhaseNewton): ChampEcran[] {
  switch (p) {
    case "derivee":
      return [{ label: "f′(x)", labelLatex: "f'(x)=", placeholder: "ex : 5x^4 − 7", apercu: true, aideSaisie: AIDE_SAISIE_EXPRESSION }];
    case "x2":
      return [{ label: "x₂", labelLatex: "x_{2}\\approx", placeholder: "ex : 7,123456" }];
    case "x3":
      return [{ label: "x₃", labelLatex: "x_{3}\\approx", placeholder: "ex : 7,123456" }];
    default:
      return [{ label: "zéro de f", labelLatex: "x\\approx", placeholder: "ex : 7,1234" }];
  }
}

export function bonneOption(_e: E, p: PhaseNewton): string {
  return p === "formule" ? "juste" : "tourne";
}

export function explicationChoix(_e: E, p: PhaseNewton): string {
  if (p === "formule") return "On écrit l'équation de la tangente, puis on cherche où elle coupe l'axe des abscisses (y = 0) : on divise f(xₙ) par f′(xₙ) et on soustrait le résultat de xₙ.";
  return "On retrouve x₁ : la suite alterne entre deux nombres qui ne sont pas des zéros de f. Il faut partir d'un autre nombre.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(_e: E, p: PhaseNewton): AideEcran {
  switch (p) {
    case "derivee":
      return { texte: [tx("Dérive terme par terme. Ces dérivées peuvent servir :")], latex: "(x^{n})'=n\\,x^{n-1}\\qquad(\\sin x)'=\\cos x\\qquad(\\cos x)'=-\\sin x" };
    case "formule":
      return { texte: [tx(`Méthode de Newton-Raphson ${COURS_13} : écris l'équation de la tangente au point (`), lx("x_{n}"), tx(" ; "), lx("f(x_{n})"), tx("), puis cherche où elle coupe l'axe des abscisses.")], latex: "y=f(x_{n})+f'(x_{n})(x-x_{n})" };
    case "x2":
      return { texte: [tx("On applique la formule une fois :")], latex: "x_{2}=x_{1}-\\dfrac{f(x_{1})}{f'(x_{1})}" };
    case "x3":
      return { texte: [tx("On recommence à partir de "), lx("x_{2}"), tx(" :")], latex: "x_{3}=x_{2}-\\dfrac{f(x_{2})}{f'(x_{2})}" };
    case "zero":
      return { texte: [tx("Recommence le même calcul avec la dernière valeur trouvée. Sur la calculatrice, la touche Ans garde le dernier résultat : on tape le calcul une fois, puis on appuie plusieurs fois sur EXE.")] };
    case "conclusion":
      return { texte: [tx("Si la suite revient à une valeur déjà trouvée, elle recommence les mêmes calculs sans fin.")] };
  }
}

export function aide2(e: E, p: PhaseNewton): AideEcran | null {
  switch (p) {
    case "derivee":
      return { texte: [tx(e.trig ? "Ici, attention au signe : la dérivée de cos x est −sin x." : "Ici, f est un polynôme du troisième degré : sa dérivée est du deuxième degré.")] };
    case "formule":
      return { texte: [tx("Ici, pose "), lx("y=0"), tx(" dans l'équation de la tangente et isole "), lx("x"), tx(".")] };
    case "x2":
      return { texte: [tx("Ici, "), lx(`f(${n6(e.x1)})${egal6(e.f(e.x1))}${n6(e.f(e.x1))}`), tx(e.trig ? ". Calcule aussi f′(x₁), en mode radian." : ". Calcule aussi f′(x₁).")] };
    case "x3":
      return { texte: [tx("Ici, garde toutes les décimales de "), lx("x_{2}"), tx(" dans ta calculatrice (touche Ans) : n'arrondis qu'à la fin.")] };
    case "zero": {
      const reste = e.suite.length - 3;
      return { texte: [tx(`Ici, après x₃, il faut encore ${reste} calcul${reste > 1 ? "s" : ""} de la même façon.`)] };
    }
    case "conclusion":
      return { texte: [tx("Ici, calcule "), lx("f(x_{1})"), tx(" : vaut-il 0 ? Puis compare "), lx("x_{3}"), tx(" et "), lx("x_{1}"), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseNewton): string {
  if (p === "derivee") return MESSAGE_EXPRESSION;
  if (p === "x2" || p === "x3" || p === "zero") return "Nombre non reconnu : écris un nombre décimal, par exemple −0,75 ou 1,375." + FIN;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseNewton): Frag[] {
  switch (p) {
    case "derivee":
      return [lx(`f'(x)=${e.fpL}`)];
    case "formule":
      return OPTIONS_FORMULE[0].fragments;
    case "x2":
      return [lx(`x_{2}${egal6(e.x2)}${n6(e.x2)}`)];
    case "x3":
      return [lx(`x_{3}${egal6(e.x3)}${n6(e.x3)}`)];
    case "zero":
      return [lx(`x\\approx ${n4(e.zero)}`), tx(" (toute valeur à moins de "), lx("10^{-4}"), tx(" du zéro convient)")];
    case "conclusion":
      return OPTIONS_CONCLUSION(e)[2].fragments;
  }
}

export const recap = reponse;
export { xi };
