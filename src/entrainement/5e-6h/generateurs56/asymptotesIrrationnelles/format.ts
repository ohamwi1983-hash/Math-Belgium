import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { CoteAsymptote, ExerciceAffineRacine, ExerciceIrrationnelle, ExerciceQuotientRacine } from "./index";
import type { Fr56 } from "../communLimitesCalcul/outils";
import { coefDevantL, latexF, polyL, termeL } from "../communLimitesCalcul/outils";

/**
 * Couche C — textes de `56gen74` « Asymptotes d'une fonction irrationnelle » (cours, point 13 ; formules de Cauchy :
 * point 12 ; expression conjuguée : point 10). Asymptote oblique notée y = mx + p (décision du professeur, 04/12/2026).
 */

type E = ExerciceIrrationnelle;
export type PhaseIrrationnelle = "domaine" | "limites" | "cauchyPlus" | "cauchyMoins" | "verticales" | "horizontales";
export const COURS_13 = "(cours, point 13)";
export const COURS_12 = "(cours, point 12)";

export function phasesIrrationnelle(e: E): PhaseIrrationnelle[] {
  if (e.variante === "quotientRacine") return ["domaine", "verticales", "horizontales"];
  const ph: PhaseIrrationnelle[] = ["domaine", "limites"];
  if (e.plus.m !== 0) ph.push("cauchyPlus");
  if (e.moins.m !== 0) ph.push("cauchyMoins");
  return ph;
}

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

export const radicandeL = (e: ExerciceAffineRacine) => polyL([e.c * e.c, e.d, e.e]);
export function fL(e: E): string {
  if (e.variante === "affineRacine") {
    const debut = e.alpha === 0 ? (e.beta === 0 ? "" : `${e.beta}`) : `${coefDevantL(e.alpha)}x${termeL(e.beta)}`;
    const signe = e.s > 0 ? (debut === "" ? "" : "+") : "-";
    return `${debut}${signe}\\sqrt{${radicandeL(e)}}`;
  }
  const num = e.forme === "affine" ? polyL([e.alpha, e.beta]) : `${coefDevantL(e.alpha)}x+\\sqrt{x^{2}+${e.e}}`;
  return `\\dfrac{${num}}{\\sqrt{x^{2}-${e.k * e.k}}}`;
}

const ouv = (c: string) => `\\mathopen{${c}}`;
const fer = (c: string) => `\\mathclose{${c}}`;
export const intervalleL = (g: string, a: string, b: string, d: string) => `${ouv(g)}${a}\\,;\\,${b}${fer(d)}`;
export function domaineL(e: E): string {
  if (e.variante === "quotientRacine") return `${intervalleL("]", "-\\infty", `-${e.k}`, "[")}\\cup${intervalleL("]", `${e.k}`, "+\\infty", "[")}`;
  if (!e.racines) return "\\mathbb{R}";
  const [r1, r2] = e.racines.map(latexF);
  return `${intervalleL("]", "-\\infty", r1, "]")}\\cup${intervalleL("[", r2, "+\\infty", "[")}`;
}

/** Asymptote d'un côté : « y = −4x − \dfrac{1}{2} » ou « y = 3 ». */
export function asymptoteL(c: CoteAsymptote): string {
  const p = latexF(c.p);
  if (c.m === 0) return `y=${p}`;
  const ps = c.p.n === 0 ? "" : c.p.n > 0 ? `+${p}` : p;
  return `y=${coefDevantL(c.m)}x${ps}`;
}
export const pL = (p: Fr56) => latexF(p);

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function donnees(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${fL(e)}`), tx(".")];
}

export function consigneGenerale(e: E): Frag[] {
  return [...donnees(e), tx(" On cherche les équations de toutes ses asymptotes, en distinguant "), lx("+\\infty"), tx(" et "), lx("-\\infty"), tx(".")];
}

export function libelle(_e: E, phase: PhaseIrrationnelle): string {
  switch (phase) {
    case "domaine":
      return "Domaine";
    case "limites":
      return "Limites en +∞ et en −∞";
    case "cauchyPlus":
      return "Asymptote oblique en +∞";
    case "cauchyMoins":
      return "Asymptote oblique en −∞";
    case "verticales":
      return "Asymptotes verticales";
    case "horizontales":
      return "Asymptotes horizontales";
  }
}

export function consigne(e: E, phase: PhaseIrrationnelle): Frag[] {
  switch (phase) {
    case "domaine":
      return [tx("Quel est le domaine de "), lx("f"), tx(" ?")];
    case "limites":
      return [tx("Calcule la limite de "), lx("f"), tx(" en "), lx("+\\infty"), tx(", puis en "), lx("-\\infty"), tx(".")];
    case "cauchyPlus":
    case "cauchyMoins": {
      const inf = phase === "cauchyPlus" ? "+\\infty" : "-\\infty";
      return [tx("En "), lx(inf), tx(", "), lx("f"), tx(" tend vers l'infini. Calcule "), lx(`m=\\lim\\limits_{x\\to ${inf}}\\dfrac{f(x)}{x}`), tx(" et "), lx(`p=\\lim\\limits_{x\\to ${inf}}\\big(f(x)-mx\\big)`), tx(".")];
    }
    case "verticales": {
      const k = (e as ExerciceQuotientRacine).k;
      return [tx("Calcule "), lx(`\\lim\\limits_{x\\to ${k}^{+}}f(x)`), tx(" et "), lx(`\\lim\\limits_{x\\to -${k}^{-}}f(x)`), tx(".")];
    }
    case "horizontales":
      return [tx("Calcule la limite de "), lx("f"), tx(" en "), lx("+\\infty"), tx(", puis en "), lx("-\\infty"), tx(".")];
  }
}

export function champs(e: E, phase: PhaseIrrationnelle): ChampEcran[] {
  switch (phase) {
    case "limites":
    case "horizontales":
      return [
        { label: "limite en plus l'infini", labelLatex: "\\lim\\limits_{x\\to+\\infty}f(x)=", placeholder: "ex : 17/13", saisie: { type: "limite" } },
        { label: "limite en moins l'infini", labelLatex: "\\lim\\limits_{x\\to-\\infty}f(x)=", placeholder: "ex : 17/13", saisie: { type: "limite" } },
      ];
    case "cauchyPlus":
    case "cauchyMoins":
      return [
        { label: "pente m", labelLatex: "m=", placeholder: "ex : −4" },
        { label: "ordonnée à l'origine p", labelLatex: "p=", placeholder: "ex : −1/2" },
      ];
    case "verticales": {
      const k = (e as ExerciceQuotientRacine).k;
      return [
        { label: `limite à droite de ${k}`, labelLatex: `\\lim\\limits_{x\\to ${k}^{+}}f(x)=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
        { label: `limite à gauche de −${k}`, labelLatex: `\\lim\\limits_{x\\to -${k}^{-}}f(x)=`, placeholder: "ex : 17/13", saisie: { type: "limite" } },
      ];
    }
    default:
      return [];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Choix du domaine
 * ---------------------------------------------------------------------------------------------- */

/** Options du domaine, dans l'ordre tiré avec l'exercice (`e.ordre`). */
export function optionsDomaine(e: E): OptionEcran[] {
  const toutes = optionsDomaineBrutes(e);
  return e.ordre.map((id) => toutes.find((o) => o.id === id)!).filter(Boolean);
}

function optionsDomaineBrutes(e: E): OptionEcran[] {
  if (e.variante === "quotientRacine") {
    const k = e.k;
    return [
      { id: "bonne", fragments: [lx(domaineL(e))] },
      { id: "ferme", fragments: [lx(`${intervalleL("]", "-\\infty", `-${k}`, "]")}\\cup${intervalleL("[", `${k}`, "+\\infty", "[")}`)] },
      { id: "entre", fragments: [lx(intervalleL("]", `-${k}`, `${k}`, "["))] },
      { id: "prive", fragments: [lx(`\\mathbb{R}\\setminus\\{-${k}\\,;${k}\\}`)] },
    ];
  }
  if (!e.racines) {
    return [
      { id: "bonne", fragments: [lx("\\mathbb{R}")] },
      { id: "positifs", fragments: [lx(intervalleL("[", "0", "+\\infty", "["))] },
      { id: "strict", fragments: [lx(intervalleL("]", "0", "+\\infty", "["))] },
    ];
  }
  const [r1, r2] = e.racines.map(latexF);
  return [
    { id: "bonne", fragments: [lx(domaineL(e))] },
    { id: "entre", fragments: [lx(intervalleL("[", r1, r2, "]"))] },
    { id: "ouvert", fragments: [lx(`${intervalleL("]", "-\\infty", r1, "[")}\\cup${intervalleL("]", r2, "+\\infty", "[")}`)] },
    { id: "R", fragments: [lx("\\mathbb{R}")] },
  ];
}

export function explicationChoix(e: E): string {
  if (e.variante === "quotientRacine") return "La racine est au dénominateur : il faut x² − k² strictement positif, donc x à l'extérieur de [−k ; k], bornes exclues.";
  if (!e.racines) return "Le discriminant du radicande est négatif : le radicande est toujours positif, la racine existe pour tout réel.";
  return "Un trinôme est du signe de son premier coefficient (positif) à l'extérieur de ses racines : on garde les deux morceaux extérieurs, racines comprises.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseIrrationnelle): AideEcran {
  switch (phase) {
    case "domaine":
      return e.variante === "quotientRacine"
        ? { texte: [tx("Une racine carrée au dénominateur : le radicande doit être strictement positif.")] }
        : { texte: [tx("Le radicande doit être positif ou nul. Étudie le signe du trinôme sous la racine (discriminant, racines).")] };
    case "limites":
      return { texte: [tx(`Calcule séparément en +∞ et en −∞ ${COURS_13} : sous la racine, mets x² en évidence. Attention :`)], latex: "\\sqrt{x^{2}}=|x|=x\\ \\text{en}\\ +\\infty,\\qquad |x|=-x\\ \\text{en}\\ -\\infty" };
    case "cauchyPlus":
    case "cauchyMoins":
      return { texte: [tx(`Formules de Cauchy ${COURS_12} : la droite y = mx + p est asymptote oblique si`)], latex: "m=\\lim\\dfrac{f(x)}{x}\\neq 0\\quad\\text{et}\\quad p=\\lim\\big(f(x)-mx\\big)\\in\\mathbb{R}" };
    case "verticales":
      return { texte: [tx("Calcule d'abord la limite du numérateur. Si elle n'est pas nulle, c'est une forme « nombre ⁄ 0⁺ » : la limite est infinie.")] };
    case "horizontales":
      return { texte: [tx("Divise numérateur et dénominateur par "), lx("|x|"), tx(". Attention : "), lx("|x|=x"), tx(" en "), lx("+\\infty"), tx(", et "), lx("|x|=-x"), tx(" en "), lx("-\\infty"), tx(".")] };
  }
}

export function aide2(e: E, phase: PhaseIrrationnelle): AideEcran | null {
  if (e.variante === "quotientRacine") {
    switch (phase) {
      case "domaine":
        return { texte: [tx("Ici, résous "), lx(`x^{2}-${e.k * e.k}>0`), tx(".")] };
      case "verticales":
        return {
          texte: [tx("Ici, le numérateur vaut environ "), lx(`${nombreL(e.numK)}`), tx(" en "), lx(`${e.k}`), tx(" et "), lx(`${nombreL(e.numMoinsK)}`), tx(" en "), lx(`-${e.k}`), tx(". Le dénominateur tend vers "), lx("0^{+}"), tx(".")],
        };
      case "horizontales":
        return e.forme === "affine"
          ? { texte: [tx("Ici, en "), lx("-\\infty"), tx(" : "), lx(`\\dfrac{${coefDevantL(e.alpha)}x}{|x|}=\\dfrac{${coefDevantL(e.alpha)}x}{-x}`), tx(".")] }
          : { texte: [tx("Ici, "), lx("\\sqrt{x^{2}+" + e.e + "}=|x|\\sqrt{1+\\dfrac{" + e.e + "}{x^{2}}}"), tx(" : remplace "), lx("|x|"), tx(" de chaque côté.")] };
      default:
        return null;
    }
  }
  switch (phase) {
    case "domaine":
      return e.racines
        ? { texte: [tx("Ici, le radicande se factorise :")], latex: `${radicandeL(e)}=${facteursL(e)}` }
        : { texte: [tx("Ici, calcule le discriminant de "), lx(radicandeL(e)), tx(".")] };
    case "limites": {
      const mPlus = e.alpha + e.s * e.c;
      const mMoins = e.alpha - e.s * e.c;
      return {
        texte: [tx("Ici, le coefficient de "), lx("x"), tx(" vaut "), lx(`${e.alpha}${e.s > 0 ? "+" : "-"}${e.c}=${mPlus}`), tx(" en "), lx("+\\infty"), tx(", et "), lx(`${e.alpha}${e.s > 0 ? "-" : "+"}${e.c}=${mMoins}`), tx(" en "), lx("-\\infty"), tx(". S'il est nul, multiplie par l'expression conjuguée.")],
      };
    }
    case "cauchyPlus":
    case "cauchyMoins": {
      const plus = phase === "cauchyPlus";
      return { texte: [tx("Ici, pour "), lx("p"), tx(", "), lx("f(x)-mx"), tx(" donne une forme "), lx("\\infty-\\infty"), tx(" : multiplie par "), lx(`\\sqrt{${radicandeL(e)}}${plus ? "+" : "-"}${e.c === 1 ? "" : e.c}x`), tx(".")] };
    }
    default:
      return null;
  }
}

const nombreL = (x: number) => (Number.isInteger(Math.round(x * 1e9) / 1e9) ? `${Math.round(x)}` : `${(Math.round(x * 100) / 100).toString().replace(".", "{,}")}`);

export function facteursL(e: ExerciceAffineRacine): string {
  if (!e.racines) return radicandeL(e);
  const f = (r: Fr56) => {
    const p = r.n * (e.c / r.d); // c·r = p (entier)
    const cx = e.c === 1 ? "x" : `${e.c}x`;
    return p === 0 ? cx : `(${cx}${p > 0 ? `-${p}` : `+${-p}`})`;
  };
  return `${f(e.racines[0])}${f(e.racines[1])}`;
}

export function messageIllisible(_e: E, phase: PhaseIrrationnelle): string {
  if (phase === "cauchyPlus" || phase === "cauchyMoins") return "Nombre non reconnu : écris un nombre, par exemple −4 ou −1/2. Cette saisie ne compte pas comme une tentative.";
  return MESSAGES_56.limite;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseIrrationnelle): Frag[] {
  switch (phase) {
    case "domaine":
      return [lx(`\\text{dom}\\,f=${domaineL(e)}`)];
    case "limites": {
      const a = e as ExerciceAffineRacine;
      return [lx(`\\lim\\limits_{x\\to+\\infty}f(x)=${a.plus.limite.l}`), tx(" et "), lx(`\\lim\\limits_{x\\to-\\infty}f(x)=${a.moins.limite.l}`)];
    }
    case "cauchyPlus":
    case "cauchyMoins": {
      const c = phase === "cauchyPlus" ? (e as ExerciceAffineRacine).plus : (e as ExerciceAffineRacine).moins;
      return [lx(`m=${c.m}`), tx(" et "), lx(`p=${pL(c.p)}`), tx(" : asymptote oblique "), lx(asymptoteL(c)), tx(phase === "cauchyPlus" ? " en " : " en "), lx(phase === "cauchyPlus" ? "+\\infty" : "-\\infty")];
    }
    case "verticales": {
      const q = e as ExerciceQuotientRacine;
      return [lx(`\\lim\\limits_{x\\to ${q.k}^{+}}f(x)=${q.limK.l}`), tx(" et "), lx(`\\lim\\limits_{x\\to -${q.k}^{-}}f(x)=${q.limMoinsK.l}`), tx(" : asymptotes verticales "), lx(`x=${q.k}`), tx(" et "), lx(`x=-${q.k}`)];
    }
    case "horizontales": {
      const q = e as ExerciceQuotientRacine;
      return [lx(`\\lim\\limits_{x\\to+\\infty}f(x)=${pL(q.ahPlus)}`), tx(" et "), lx(`\\lim\\limits_{x\\to-\\infty}f(x)=${pL(q.ahMoins)}`), tx(" : asymptotes horizontales "), lx(`y=${pL(q.ahPlus)}`), tx(" en "), lx("+\\infty"), tx(" et "), lx(`y=${pL(q.ahMoins)}`), tx(" en "), lx("-\\infty")];
    }
  }
}

export const recap = reponse;

/** Bilan des asymptotes (réponse brève). */
export function bilanAsymptotes(e: E): Frag[] {
  if (e.variante === "quotientRacine")
    return [tx("AV "), lx(`x=${e.k}`), tx(" (à droite) et "), lx(`x=-${e.k}`), tx(" (à gauche) ; AH "), lx(`y=${pL(e.ahPlus)}`), tx(" en "), lx("+\\infty"), tx(" et "), lx(`y=${pL(e.ahMoins)}`), tx(" en "), lx("-\\infty")];
  const nom = (c: CoteAsymptote) => (c.m === 0 ? "AH " : "AO ");
  return [tx(nom(e.plus)), lx(asymptoteL(e.plus)), tx(" en "), lx("+\\infty"), tx(" ; "), tx(nom(e.moins)), lx(asymptoteL(e.moins)), tx(" en "), lx("-\\infty")];
}
