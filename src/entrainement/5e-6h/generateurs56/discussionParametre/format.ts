import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDiscussion, ExerciceRacine, ExerciceRationnelle } from "./index";
import { coefDevantL, facteurL, latexF, polyL } from "../communLimitesCalcul/outils";

/**
 * Couche C — textes de `56gen72` « Discuter une limite selon un paramètre r » (cours, point 10 : expression
 * conjuguée ; point 8 : fonction rationnelle en un réel). Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceDiscussion;
export type PhaseDiscussion = "critique" | "casCritique" | "plusGrand" | "plusPetit" | "formeFI" | "casFI" | "autres";
export const COURS_10 = "(cours, point 10)";
export const COURS_8 = "(cours, point 8)";

export function phasesDiscussion(e: E): PhaseDiscussion[] {
  return e.variante === "rationnelle" ? ["critique", "casCritique", "plusGrand", "plusPetit"] : ["formeFI", "casFI", "autres"];
}

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

/** « 2x-3r », « x+2r ». */
export const numerateurL = (e: ExerciceRationnelle) => `${coefDevantL(e.p)}x${e.q > 0 ? "-" : "+"}${Math.abs(e.q) === 1 ? "" : Math.abs(e.q)}r`;
/** Numérateur en a : « 4-3r ». */
export const numerateurEnAL = (e: ExerciceRationnelle) => `${e.p * e.a}${e.q > 0 ? "-" : "+"}${Math.abs(e.q) === 1 ? "" : Math.abs(e.q)}r`;
export const denominateurCoefs = (e: ExerciceRationnelle) => [e.c, -e.c * (e.a + e.b), e.c * e.a * e.b];
export const denominateurL = (e: ExerciceRationnelle) => polyL(denominateurCoefs(e));
export const denominateurFactoriseL = (e: ExerciceRationnelle) => `${e.c === 1 ? "" : e.c}(${facteurL(e.a)})${e.b === 0 ? "x" : `(${facteurL(e.b)})`}`;
export const r0L = (e: ExerciceRationnelle) => latexF(e.r0);

export const numRacineL = (e: ExerciceRacine) => `r${e.sN > 0 ? "+" : "-"}\\sqrt{x^{2}+r^{2}}`;
export const denRacineL = (e: ExerciceRacine) => (e.sD > 0 ? `-${e.m}+\\sqrt{x^{2}+${e.m * e.m}}` : `${e.m}-\\sqrt{x^{2}+${e.m * e.m}}`);

export function fL(e: E): string {
  return e.variante === "rationnelle" ? `\\dfrac{${numerateurL(e)}}{${denominateurL(e)}}` : `\\dfrac{${numRacineL(e)}}{${denRacineL(e)}}`;
}
export const pointL = (e: E) => (e.variante === "rationnelle" ? `${e.a}` : "0");
export const limFL = (e: E, cote = "") => `\\lim\\limits_{x\\to ${pointL(e)}${cote}}f(x)`;

/** Ensemble des r qui donnent la forme 0 ⁄ 0 (racine). */
export const ensembleFIL = (e: ExerciceRacine) => (e.sN > 0 ? "r\\leqslant 0" : "r\\geqslant 0");
export const casStrictL = (e: ExerciceRacine) => (e.sN > 0 ? "r<0" : "r>0");
export const autreSigneL = (e: ExerciceRacine) => (e.sN > 0 ? "r>0" : "r<0");
/** −sD·m/r en KaTeX. */
export const limFIL = (e: ExerciceRacine) => `${-e.sD < 0 ? "-" : ""}\\dfrac{${e.m}}{r}`;

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function donnees(e: E): Frag[] {
  return [tx("Soit "), lx("r"), tx(" un nombre réel. On considère la fonction "), lx(`f(x)=${fL(e)}`), tx(".")];
}

export function consigneGenerale(e: E): Frag[] {
  return [...donnees(e), tx(" On veut discuter "), lx(limFL(e)), tx(" selon la valeur de "), lx("r"), tx(".")];
}

export function libelle(_e: E, phase: PhaseDiscussion): string {
  switch (phase) {
    case "critique":
      return "Valeur critique de r";
    case "casCritique":
      return "Limite pour la valeur critique";
    case "plusGrand":
      return "Limites pour r plus grand";
    case "plusPetit":
      return "Limites pour r plus petit";
    case "formeFI":
      return "Quand a-t-on 0 ⁄ 0 ?";
    case "casFI":
      return "Limite dans le cas 0 ⁄ 0";
    case "autres":
      return "Les autres cas";
  }
}

export function consigne(e: E, phase: PhaseDiscussion): Frag[] {
  switch (phase) {
    case "critique":
      return [tx("Le dénominateur s'annule en "), lx(`x=${(e as ExerciceRationnelle).a}`), tx(". Pour quelle valeur "), lx("r_0"), tx(" de "), lx("r"), tx(" le numérateur s'annule-t-il aussi en ce point ?")];
    case "casCritique":
      return [tx("Calcule la limite quand "), lx(`r=${r0L(e as ExerciceRationnelle)}`), tx(".")];
    case "plusGrand":
      return [tx("Pour "), lx(`r>${r0L(e as ExerciceRationnelle)}`), tx(", donne les limites de "), lx("f"), tx(" à gauche et à droite de "), lx(pointL(e)), tx(".")];
    case "plusPetit":
      return [tx("Pour "), lx(`r<${r0L(e as ExerciceRationnelle)}`), tx(", donne les limites de "), lx("f"), tx(" à gauche et à droite de "), lx(pointL(e)), tx(".")];
    case "formeFI":
      return [tx("En "), lx("x=0"), tx(", le dénominateur s'annule. Pour quelles valeurs de "), lx("r"), tx(" le numérateur s'annule-t-il aussi ?")];
    case "casFI":
      return [tx("Pour "), lx(casStrictL(e as ExerciceRacine)), tx(", calcule "), lx(limFL(e)), tx(". Ta réponse dépend de "), lx("r"), tx(".")];
    case "autres":
      return [tx("Donne "), lx(limFL(e)), tx(" pour "), lx("r=0"), tx(", puis pour "), lx(autreSigneL(e as ExerciceRacine)), tx(".")];
  }
}

export function champs(e: E, phase: PhaseDiscussion): ChampEcran[] {
  const a = pointL(e);
  switch (phase) {
    case "critique":
      return [{ label: "valeur critique r₀", labelLatex: "r_0=", placeholder: "ex : 13/7" }];
    case "casCritique":
      return [{ label: "limite pour r = r₀", labelLatex: `${limFL(e)}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } }];
    case "plusGrand":
    case "plusPetit":
      return [
        { label: `limite à gauche de ${a}`, labelLatex: `${limFL(e, "^{-}")}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
        { label: `limite à droite de ${a}`, labelLatex: `${limFL(e, "^{+}")}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
      ];
    case "casFI":
      return [{ label: "limite en fonction de r", labelLatex: `${limFL(e)}=`, placeholder: "ex : −7/r" }];
    case "autres":
      return [
        { label: "limite pour r = 0", labelLatex: `\\text{pour } r=0 :\\ ${limFL(e)}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
        { label: "limite pour l'autre signe de r", labelLatex: `\\text{pour } ${autreSigneL(e as ExerciceRacine)} :\\ ${limFL(e)}=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
      ];
    default:
      return [];
  }
}

export const OPTIONS_FI: OptionEcran[] = [
  { id: "neg", fragments: [lx("r<0")] },
  { id: "negLarge", fragments: [lx("r\\leqslant 0")] },
  { id: "zero", fragments: [lx("r=0")] },
  { id: "pos", fragments: [lx("r>0")] },
  { id: "posLarge", fragments: [lx("r\\geqslant 0")] },
];
export const bonneOption = (e: E) => ((e as ExerciceRacine).sN > 0 ? "negLarge" : "posLarge");
export const explicationChoix = (e: E) =>
  (e as ExerciceRacine).sN > 0
    ? "En x = 0, le numérateur vaut r + √(r²) = r + |r|. C'est 0 quand |r| = −r, c'est-à-dire pour r ⩽ 0."
    : "En x = 0, le numérateur vaut r − √(r²) = r − |r|. C'est 0 quand |r| = r, c'est-à-dire pour r ⩾ 0.";

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseDiscussion): AideEcran {
  switch (phase) {
    case "critique":
      return { texte: [tx(`Si le numérateur s'annule aussi en ce point, on obtient la forme indéterminée 0 ⁄ 0 ${COURS_8}. C'est le cas à part.`)] };
    case "casCritique":
      return { texte: [tx("Forme 0 ⁄ 0 : le numérateur et le dénominateur ont le facteur "), lx(`${facteurL((e as ExerciceRationnelle).a)}`), tx(" en commun. Factorise, simplifie, puis remplace "), lx("x"), tx(".")] };
    case "plusGrand":
    case "plusPetit":
      return { texte: [tx("Forme « nombre non nul ⁄ 0 » : la limite est infinie. Son signe vient du signe du numérateur et du signe du dénominateur de chaque côté.")] };
    case "formeFI":
      return { texte: [tx("Pour tout réel "), lx("r"), tx(", "), lx("\\sqrt{r^{2}}=|r|"), tx(" : c'est "), lx("r"), tx(" si "), lx("r\\geqslant 0"), tx(", et "), lx("-r"), tx(" si "), lx("r<0"), tx(".")] };
    case "casFI":
      return { texte: [tx(`Forme 0 ⁄ 0 avec des racines carrées : multiplie le numérateur ET le dénominateur par leur expression conjuguée ${COURS_10}.`)], latex: "(A-B)(A+B)=A^{2}-B^{2}" };
    case "autres":
      return { texte: [tx("Remplace "), lx("r"), tx(" par 0 dans "), lx("f"), tx(" : le numérateur devient "), lx("\\pm\\sqrt{x^{2}}=\\pm|x|"), tx(". Pour l'autre signe, le numérateur ne tend pas vers 0.")] };
  }
}

export function aide2(e: E, phase: PhaseDiscussion): AideEcran | null {
  if (e.variante === "rationnelle") {
    switch (phase) {
      case "critique":
        return { texte: [tx("Ici, le numérateur en "), lx(`x=${e.a}`), tx(" vaut "), lx(numerateurEnAL(e)), tx(". Résous l'équation « ce nombre = 0 », d'inconnue "), lx("r"), tx(".")] };
      case "casCritique":
        return { texte: [tx("Ici, le dénominateur se factorise :")], latex: `${denominateurL(e)}=${denominateurFactoriseL(e)}` };
      default: {
        const num = phase === "plusGrand" ? `r>${r0L(e)}` : `r<${r0L(e)}`;
        return { texte: [tx("Ici, pour "), lx(num), tx(", cherche le signe de "), lx(numerateurEnAL(e)), tx(". Puis le signe de "), lx(denominateurFactoriseL(e)), tx(" juste à gauche et juste à droite de "), lx(`${e.a}`), tx(".")] };
      }
    }
  }
  switch (phase) {
    case "formeFI":
      return { texte: [tx("Ici, en "), lx("x=0"), tx(", le numérateur vaut "), lx(`r${e.sN > 0 ? "+" : "-"}|r|`), tx(". Pour quels "), lx("r"), tx(" ce nombre est-il nul ?")] };
    case "casFI":
      return {
        texte: [tx("Ici, après les deux multiplications, il reste un quotient de racines. Avec "), lx(casStrictL(e)), tx(", n'oublie pas que "), lx(`\\sqrt{r^{2}}=${e.sN > 0 ? "-r" : "r"}`), tx(".")],
      };
    case "autres":
      return { texte: [tx("Ici, le dénominateur "), lx(denRacineL(e)), tx(" tend vers "), lx(e.sD > 0 ? "0^{+}" : "0^{-}"), tx(" (car "), lx(`\\sqrt{x^{2}+${e.m * e.m}}\\geqslant ${e.m}`), tx(").")] };
    default:
      return null;
  }
}

export function messageIllisible(_e: E, phase: PhaseDiscussion): string {
  if (phase === "casFI") return "Expression non reconnue : écris une expression en r, par exemple −3/r ou 2/(3r). Cette saisie ne compte pas comme une tentative.";
  if (phase === "critique") return "Nombre non reconnu : écris un nombre, par exemple 4/3 ou −2. Cette saisie ne compte pas comme une tentative.";
  return MESSAGES_56.limite;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseDiscussion): Frag[] {
  if (e.variante === "rationnelle") {
    switch (phase) {
      case "critique":
        return [lx(`r_0=${r0L(e)}`)];
      case "casCritique":
        return [tx("Pour "), lx(`r=${r0L(e)}`), tx(" : "), lx(`${limFL(e)}=${latexF(e.limCritique)}`)];
      case "plusGrand":
      case "plusPetit": {
        const l = phase === "plusGrand" ? e.plusGrand : e.plusPetit;
        return [tx("Pour "), lx(`r${phase === "plusGrand" ? ">" : "<"}${r0L(e)}`), tx(" : "), lx(`${limFL(e, "^{-}")}=${l[0].l}`), tx(" et "), lx(`${limFL(e, "^{+}")}=${l[1].l}`)];
      }
      default:
        return [];
    }
  }
  switch (phase) {
    case "formeFI":
      return [tx("Forme 0 ⁄ 0 pour "), lx(ensembleFIL(e)), tx(".")];
    case "casFI":
      return [tx("Pour "), lx(casStrictL(e)), tx(" : "), lx(`${limFL(e)}=${limFIL(e)}`)];
    case "autres":
      return [tx("Pour "), lx("r=0"), tx(" et pour "), lx(autreSigneL(e)), tx(" : "), lx(`${limFL(e)}=${e.limAutre.l}`)];
    default:
      return [];
  }
}

export const recap = reponse;
