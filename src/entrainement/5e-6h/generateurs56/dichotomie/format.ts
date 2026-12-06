import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { nbL, nbT } from "../../commun56/lecture56";
import type { ExerciceDicho, PasDicho } from "./index";
import { coursPoint } from "../communContinuite";

/**
 * Couche C — textes de `56gen79` « Dichotomie » (cours, point 5). Calculatrice Casio Graph Math+ en mode radian pour
 * les fonctions trigonométriques. Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceDicho;
export type PhaseDicho = "depart" | "commencer" | "pas1" | "pas2" | "nombrePas" | "valeur" | "zeros";
export const COURS_5 = coursPoint(5);
const FIN = " Cette saisie ne compte pas comme une tentative.";

export const phasesDicho = (e: E): PhaseDicho[] => (e.impossible ? ["depart", "commencer", "zeros"] : ["depart", "commencer", "pas1", "pas2", "nombrePas", "valeur"]);
/** Nombre de puces fixe : le cas impossible n'a que trois écrans (le nombre d'écrans ne trahit pas le verdict). */
export const NOMBRE_PUCES = 6;

export const numL = (x: number) => nbL(x, 4);
export const numT = (x: number) => nbT(x, 4);
export const intervalleL = (g: number, d: number) => `[${numL(g)}\\,;\\,${numL(d)}]`;
export const intervalleT = (g: number, d: number) => `[${numT(g)} ; ${numT(d)}]`;
export const puissanceL = (p: number) => `10^{-${p}}`;
/** « 0,01 », « 0,001 », « 0,0001 ». */
export const precisionL = (p: number) => nbL(10 ** -p, p);

/** f(a) écrit « = » (exact) ou « ≈ » (arrondi au dix-millième). */
export const valeurL = (e: E, x: number) => (e.exactes || Math.abs(x - Math.round(x)) < 1e-12 ? `=${numL(x)}` : `\\approx ${numL(x)}`);

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur l'intervalle "), lx(intervalleL(e.a, e.b)), tx(e.variante === "trigo" ? " (angles en radians). " : ". "), tx("On cherche un zéro de "), lx("f"), tx(" par dichotomie, à "), lx(precisionL(e.precision)), tx(" près.")];
}

export function libelle(_e: E, p: PhaseDicho): string {
  return { depart: "Images aux bornes", commencer: "Peut-on commencer ?", pas1: "Premier pas", pas2: "Deuxième pas", nombrePas: "Nombre de pas", valeur: "Valeur approchée", zeros: "Les zéros de f" }[p];
}

function pasDe(e: E, p: PhaseDicho): PasDicho {
  return e.pas[p === "pas1" ? 0 : 1];
}

export function consigne(e: E, p: PhaseDicho): Frag[] {
  switch (p) {
    case "depart":
      return [tx("Calcule "), lx(`f(${numL(e.a)})`), tx(" et "), lx(`f(${numL(e.b)})`), tx(e.exactes || e.variante === "polynome" ? "." : " (arrondis au centième).")];
    case "commencer":
      return [tx("Peut-on commencer la dichotomie sur "), lx(intervalleL(e.a, e.b)), tx(" ? Choisis ta réponse.")];
    case "pas1":
    case "pas2": {
      const s = pasDe(e, p);
      return [tx("On part de "), lx(intervalleL(s.g, s.d)), tx(". Calcule le milieu "), lx("m"), tx(", trouve le signe de "), lx("f(m)"), tx(", puis choisis le nouvel intervalle.")];
    }
    case "nombrePas":
      return [tx("À chaque pas, l'amplitude de l'intervalle est divisée par 2. Combien de pas faut-il au minimum, depuis "), lx(intervalleL(e.a, e.b)), tx(", pour que l'amplitude soit plus petite que "), lx(precisionL(e.precision)), tx(" ?")];
    case "valeur":
      return [tx("Avec ta calculatrice, continue la dichotomie. Donne une valeur approchée du zéro de "), lx("f"), tx(" à "), lx(precisionL(e.precision)), tx(" près.")];
    case "zeros":
      return [tx("Que peut-on dire des zéros de "), lx("f"), tx(" ? Choisis ta réponse.")];
  }
}

export const OPTIONS_COMMENCER = (e: E): OptionEcran[] => [
  { id: "oui", fragments: [tx("Oui : "), lx("f"), tx(" est continue sur "), lx(intervalleL(e.a, e.b)), tx(" et "), lx(`f(${numL(e.a)})\\cdot f(${numL(e.b)})<0`), tx(".")] },
  { id: "memeSigne", fragments: [tx("Non : "), lx(`f(${numL(e.a)})`), tx(" et "), lx(`f(${numL(e.b)})`), tx(" ont le même signe.")] },
  { id: "pasContinue", fragments: [tx("Non : "), lx("f"), tx(" n'est pas continue sur "), lx(intervalleL(e.a, e.b)), tx(".")] },
];

export const OPTIONS_ZEROS = (e: E): OptionEcran[] => [
  { id: "aucun", fragments: [lx("f"), tx(" n'a aucun zéro : "), lx("f(x)>0"), tx(" pour tout réel "), lx("x"), tx(".")] },
  { id: "bolzano", fragments: [lx("f"), tx(" n'a aucun zéro, car "), lx(`f(${numL(e.a)})\\cdot f(${numL(e.b)})>0`), tx(".")] },
  { id: "intervalle", fragments: [tx("Il faut seulement choisir un intervalle plus petit dans "), lx(intervalleL(e.a, e.b)), tx(".")] },
  { id: "unZero", fragments: [lx("f"), tx(" a un zéro dans "), lx(intervalleL(e.a, e.b)), tx(", mais il faut plus de pas.")] },
];

export function mode(e: E, p: PhaseDicho): ModeEcran {
  if (p === "commencer") return { type: "choix", options: OPTIONS_COMMENCER(e) };
  if (p === "zeros") return { type: "choix", options: OPTIONS_ZEROS(e) };
  return { type: "champs", champs: champs(e, p) };
}

function champs(e: E, p: PhaseDicho): ChampEcran[] {
  switch (p) {
    case "depart":
      return [e.a, e.b].map((x) => ({ label: `f(${numT(x)})`, labelLatex: `f(${numL(x)})=`, placeholder: "ex : 7,25" }));
    case "pas1":
    case "pas2": {
      const s = pasDe(e, p);
      return [
        { label: "milieu m", labelLatex: "m=", placeholder: "ex : 7,25" },
        { label: "signe de f(m)", labelLatex: "\\text{signe de } f(m) :", placeholder: "", saisie: { type: "boutons", options: [{ valeur: "pos", libelle: "f(m) > 0" }, { valeur: "neg", libelle: "f(m) < 0" }] } },
        { label: "nouvel intervalle", labelLatex: "\\text{nouvel intervalle :}", placeholder: "", saisie: { type: "boutons", options: [{ valeur: "gauche", libelle: intervalleT(s.g, s.m) }, { valeur: "droite", libelle: intervalleT(s.m, s.d) }] } },
      ];
    }
    case "nombrePas":
      return [{ label: "nombre de pas", labelLatex: "n=", placeholder: "ex : 47" }];
    default:
      return [{ label: "valeur approchée du zéro", labelLatex: "x_{0}\\approx", placeholder: "ex : 7,25" }];
  }
}

export function bonneOption(e: E, p: PhaseDicho): string {
  if (p === "commencer") return e.impossible ? "memeSigne" : "oui";
  return "aucun";
}

export function explicationChoix(e: E, p: PhaseDicho): string {
  if (p === "commencer") return e.impossible ? "f(a) et f(b) sont tous les deux positifs : le théorème de Bolzano ne s'applique pas." : "f est continue sur [a ; b] et f(a), f(b) sont de signes contraires : il y a au moins un zéro, la dichotomie peut commencer.";
  return "On minore f(x) par un nombre strictement positif : f ne s'annule jamais. Un produit f(a) · f(b) positif, seul, ne prouve rien.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseDicho): AideEcran {
  switch (p) {
    case "depart":
      return { texte: [tx(e.variante === "trigo" ? "Mets ta calculatrice en mode radian, puis remplace " : "Remplace "), lx("x"), tx(" par chaque borne dans l'expression de "), lx("f"), tx(".")] };
    case "commencer":
      return { texte: [tx(`La dichotomie repose sur le théorème de Bolzano ${COURS_5} : il faut `), lx("f"), tx(" continue sur "), lx("[a\\,;\\,b]"), tx(" et "), lx("f(a)\\cdot f(b)<0"), tx(".")] };
    case "pas1":
    case "pas2":
      return { texte: [tx("Le milieu de "), lx("[g\\,;\\,d]"), tx(" est "), lx("m=\\dfrac{g+d}{2}"), tx(". On garde la moitié où "), lx("f"), tx(" change de signe.")] };
    case "nombrePas":
      return { texte: [tx("Après "), lx("n"), tx(" pas, l'amplitude vaut "), lx("\\dfrac{b-a}{2^{n}}"), tx(". Cherche le plus petit "), lx("n"), tx(" qui la rend plus petite que la précision.")] };
    case "valeur":
      return { texte: [tx("Continue les pas jusqu'à une amplitude plus petite que la précision : tout nombre du dernier intervalle convient.")] };
    case "zeros":
      return { texte: [tx("Si "), lx("f(a)\\cdot f(b)>0"), tx(", le théorème ne dit rien : il faut une autre raison pour conclure.")] };
  }
}

export function aide2(e: E, p: PhaseDicho): AideEcran | null {
  switch (p) {
    case "depart":
      return { texte: [tx("Ici, calcule "), lx(`f(${numL(e.a)})`), tx(" : regarde surtout son signe.")] };
    case "commencer":
      return { texte: [tx(e.continuite === "polynôme" ? "Ici, f est un polynôme." : e.continuite === "tan" ? "Ici, tan est continue sur ]−π/2 ; π/2[, qui contient l'intervalle." : e.continuite === "racine" ? "Ici, f est une somme de fonctions continues." : "Ici, sin et cos sont continues sur ℝ."), tx(" Compare ensuite les signes de "), lx(`f(${numL(e.a)})`), tx(" et "), lx(`f(${numL(e.b)})`), tx(".")] };
    case "pas1":
    case "pas2": {
      const s = pasDe(e, p);
      return { texte: [tx("Ici, "), lx(`f(${numL(s.g)})`), tx(" est "), tx(e.f(s.g) > 0 ? "positif" : "négatif"), tx(" : garde la moitié où "), lx("f(m)"), tx(" a le signe contraire.")] };
    }
    case "nombrePas":
      return { texte: [tx("Ici, "), lx(`b-a=${numL(e.b - e.a)}`), tx(" : essaie "), lx("n=6"), tx(", "), lx("n=7"), tx("… et compare "), lx(`\\dfrac{${numL(e.b - e.a)}}{2^{n}}`), tx(" à "), lx(precisionL(e.precision)), tx(".")] };
    case "valeur":
      return { texte: [tx("Ici, après le deuxième pas, tu es dans "), lx(intervalleL(e.pas[1].gauche ? e.pas[1].g : e.pas[1].m, e.pas[1].gauche ? e.pas[1].m : e.pas[1].d)), tx(". Il reste "), lx(`${e.nombrePas - 2}`), tx(" pas.")] };
    case "zeros":
      return { texte: [tx("Ici, regarde chaque terme de "), lx(`f(x)=${e.fL}`), tx(" : peut-il être négatif ?")] };
  }
}

export function messageIllisible(_e: E, p: PhaseDicho): string {
  if (p === "nombrePas") return MESSAGES_56.entier;
  if (p === "depart" || p === "pas1" || p === "pas2" || p === "valeur") return "Nombre non reconnu : écris un nombre décimal, par exemple −0,75 ou 1,375." + FIN;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseDicho): Frag[] {
  switch (p) {
    case "depart":
      return [lx(`f(${numL(e.a)})${valeurL(e, e.fa)}`), tx(" et "), lx(`f(${numL(e.b)})${valeurL(e, e.fb)}`)];
    case "commencer":
      return OPTIONS_COMMENCER(e).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "pas1":
    case "pas2": {
      const s = pasDe(e, p);
      return [lx(`m=${numL(s.m)}`), tx(", "), lx(s.fm > 0 ? "f(m)>0" : "f(m)<0"), tx(", nouvel intervalle "), lx(s.gauche ? intervalleL(s.g, s.m) : intervalleL(s.m, s.d))];
    }
    case "nombrePas":
      return [lx(`n=${e.nombrePas}`)];
    case "valeur":
      return [lx(`x_{0}\\approx ${nbL(e.zero, e.precision)}`), tx(" (toute valeur à moins de "), lx(precisionL(e.precision)), tx(" du zéro convient)")];
    case "zeros":
      return OPTIONS_ZEROS(e)[0].fragments;
  }
}

export const recap = reponse;
