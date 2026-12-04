import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDiscussion, ExerciceRacine } from "./index";
import { limCritiqueV, limiteFI } from "./index";
import type { PhaseDiscussion } from "./format";
import { bonneOption, r0L } from "./format";
import type { Valeur } from "../communLimitesCalcul/outils";
import { approcheeValeur, lireExpressionR, lireValeurLimite, memesFonctionsR, memeValeur, statutValeur, valFr } from "../communLimitesCalcul/outils";

/**
 * Vérification de `56gen72`. Nombres et limites exacts (`lireValeurLimite`) ; limite en fonction de r : expression
 * en r comparée en cinq valeurs du bon signe (toute écriture équivalente) ; illisible → `parse_error`, sans tentative.
 */

type E = ExerciceDiscussion;

/** Valeurs de r du bon signe pour comparer deux expressions (cas 0 ⁄ 0 strict de `racine`). */
const pointsR = (e: ExerciceRacine) => (e.sN > 0 ? [-0.7, -1.3, -2.9, -4.1, -6.5] : [0.7, 1.3, 2.9, 4.1, 6.5]);

function attendu(e: E, phase: PhaseDiscussion): Valeur[] {
  if (e.variante === "rationnelle") {
    if (phase === "critique") return [valFr(e.r0)];
    if (phase === "casCritique") return [limCritiqueV(e)];
    if (phase === "plusGrand") return e.plusGrand;
    if (phase === "plusPetit") return e.plusPetit;
    return [];
  }
  if (phase === "autres") return [e.limAutre, e.limAutre];
  return [];
}

export function diagnostiquer(e: E, phase: PhaseDiscussion, v: string[]): StatutVerification[] {
  if (phase === "formeFI") return [v[0] === bonneOption(e) ? "correct" : "not_equivalent"];
  if (phase === "casFI" && e.variante === "racine") {
    if (lireValeurLimite(v[0] ?? "") !== null && !/r/i.test(v[0] ?? "")) return ["not_equivalent"];
    const f = lireExpressionR(v[0] ?? "");
    if (!f) return ["parse_error"];
    return [memesFonctionsR(f, limiteFI(e), pointsR(e)) ? "correct" : "not_equivalent"];
  }
  return attendu(e, phase).map((a, i) => statutValeur(v[i] ?? "", a));
}

export function approchee(e: E, phase: PhaseDiscussion, v: string[]): string | null {
  const a = attendu(e, phase);
  if (!a.some((x, i) => approcheeValeur(v[i] ?? "", x))) return null;
  return "Donne la valeur exacte (une fraction comme 4/3), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
}

const lu = (s: string | undefined) => lireValeurLimite(s ?? "");

export function piege(e: E, phase: PhaseDiscussion, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, phase, v);
  if (d.every((s) => s === "correct")) return null;
  if (e.variante === "rationnelle") {
    switch (phase) {
      case "critique": {
        const x = lu(v[0]);
        if (x === null) return null;
        if (memeValeur(x, -e.r0.n / e.r0.d)) return [tx("Attention au signe : résous "), lx(`${e.p * e.a}${e.q > 0 ? "-" : "+"}${Math.abs(e.q) === 1 ? "" : Math.abs(e.q)}r=0`), tx(".")];
        if (e.r0.n !== 0 && memeValeur(x, e.r0.d / e.r0.n)) return [tx("Tu as inversé la fraction : isole "), lx("r"), tx(" en divisant par son coefficient.")];
        if (memeValeur(x, e.a)) return [tx("C'est la valeur de "), lx("x"), tx(" où le dénominateur s'annule. On cherche la valeur de "), lx("r"), tx(".")];
        return null;
      }
      case "casCritique": {
        const x = lu(v[0]);
        if (x === null) return null;
        if (!Number.isFinite(x) && !Number.isNaN(x)) return [tx("Pour "), lx(`r=${r0L(e)}`), tx(", c'est une forme 0 ⁄ 0, pas « nombre ⁄ 0 » : simplifie d'abord par "), lx(`x${e.a > 0 ? `-${e.a}` : `+${-e.a}`}`), tx(".")];
        if (memeValeur(x, e.p / e.c)) return [tx("Après simplification, il reste un facteur au dénominateur : remplace "), lx("x"), tx(" par "), lx(`${e.a}`), tx(" dans ce facteur aussi.")];
        return null;
      }
      case "plusGrand":
      case "plusPetit": {
        const g = lu(v[0]);
        const dr = lu(v[1]);
        const bon = phase === "plusGrand" ? e.plusGrand : e.plusPetit;
        const autre = phase === "plusGrand" ? e.plusPetit : e.plusGrand;
        if ((g !== null && Number.isFinite(g)) || (dr !== null && Number.isFinite(dr))) return [tx("Le numérateur ne s'annule pas en "), lx(`${e.a}`), tx(" et le dénominateur tend vers 0 : la limite est infinie.")];
        if (g !== null && dr !== null && g === dr) return [tx("Le dénominateur change de signe en "), lx(`${e.a}`), tx(" (racine simple) : les deux limites sont de signes opposés.")];
        if (g === autre[0].v && dr === autre[1].v) return [tx("Le signe du numérateur dépend de "), lx("r"), tx(" : pour "), lx(`r${phase === "plusGrand" ? ">" : "<"}${r0L(e)}`), tx(", calcule-le avec un exemple de valeur de "), lx("r"), tx(".")];
        void bon;
        return null;
      }
      default:
        return null;
    }
  }
  switch (phase) {
    case "formeFI":
      if (v[0] === "neg" || v[0] === "pos") return [tx("N'oublie pas "), lx("r=0"), tx(" : le numérateur devient "), lx("\\pm\\sqrt{x^{2}}=\\pm|x|"), tx(", qui tend aussi vers 0.")];
      if (v[0] === "zero") return [lx(e.sN > 0 ? "r+|r|" : "r-|r|"), tx(" est nul pour d'autres valeurs que 0 : regarde le signe de "), lx("r"), tx(".")];
      return [tx("Pour ces valeurs de "), lx("r"), tx(", le numérateur tend vers "), lx("2r\\neq 0"), tx(".")];
    case "casFI": {
      const f = lireExpressionR(v[0] ?? "");
      if (!f) {
        const x = lu(v[0]);
        if (x !== null && !Number.isFinite(x)) return [tx("C'est une forme 0 ⁄ 0 : la limite est un nombre qui dépend de "), lx("r"), tx(". Multiplie par les expressions conjuguées.")];
        return null;
      }
      if (memesFonctionsR(f, (r) => -limiteFI(e)(r), pointsR(e))) return [tx("Le signe est faux. Pour "), lx(casStrictL(e)), tx(", "), lx(`\\sqrt{r^{2}}=|r|=${e.sN > 0 ? "-r" : "r"}`), tx(".")];
      if (memesFonctionsR(f, (r) => (-e.sD * r) / e.m, pointsR(e))) return [tx("Ta fraction est à l'envers : regarde quel facteur reste au numérateur après les deux multiplications.")];
      return null;
    }
    case "autres": {
      const a = lu(v[0]);
      const b = lu(v[1]);
      if ((a !== null && Number.isFinite(a)) || (b !== null && Number.isFinite(b))) return [tx("Ici, le dénominateur tend vers 0 mais pas le numérateur (ou plus lentement) : la limite est infinie.")];
      if (a === -e.limAutre.v || b === -e.limAutre.v) return [tx("Regarde le signe du dénominateur : "), lx(`\\sqrt{x^{2}+${e.m * e.m}}\\geqslant ${e.m}`), tx(".")];
      return null;
    }
    default:
      return null;
  }
}

const casStrictL = (e: ExerciceRacine) => (e.sN > 0 ? "r<0" : "r>0");
