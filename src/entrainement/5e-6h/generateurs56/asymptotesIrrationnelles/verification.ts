import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceIrrationnelle } from "./index";
import type { PhaseIrrationnelle } from "./format";
import type { Valeur } from "../communLimitesCalcul/outils";
import { approcheeValeur, lireValeurLimite, memeValeur, statutValeur, valEnt, valFr } from "../communLimitesCalcul/outils";

/**
 * Vérification de `56gen74`. Limites exactes (`lireValeurLimite`), m et p exacts ; valeur décimale proche d'une valeur
 * exacte : « approchée », sans tentative ; illisible : `parse_error`, sans tentative ; domaine : choix fermé.
 */

type E = ExerciceIrrationnelle;

function attendu(e: E, phase: PhaseIrrationnelle): Valeur[] {
  if (e.variante === "affineRacine") {
    if (phase === "limites") return [e.plus.limite, e.moins.limite];
    if (phase === "cauchyPlus") return [valEnt(e.plus.m), valFr(e.plus.p)];
    if (phase === "cauchyMoins") return [valEnt(e.moins.m), valFr(e.moins.p)];
    return [];
  }
  if (phase === "verticales") return [e.limK, e.limMoinsK];
  if (phase === "horizontales") return [valFr(e.ahPlus), valFr(e.ahMoins)];
  return [];
}

export function diagnostiquer(e: E, phase: PhaseIrrationnelle, v: string[]): StatutVerification[] {
  if (phase === "domaine") return [v[0] === "bonne" ? "correct" : "not_equivalent"];
  return attendu(e, phase).map((a, i) => statutValeur(v[i] ?? "", a));
}

export function approchee(e: E, phase: PhaseIrrationnelle, v: string[]): string | null {
  const a = attendu(e, phase);
  if (!a.some((x, i) => approcheeValeur(v[i] ?? "", x))) return null;
  return "Donne la valeur exacte (une fraction comme −3/2), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
}

const lu = (s: string | undefined) => lireValeurLimite(s ?? "");
const fini = (x: number | null) => x !== null && Number.isFinite(x);

export function piege(e: E, phase: PhaseIrrationnelle, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, phase, v);
  if (d.every((s) => s === "correct")) return null;
  switch (phase) {
    case "domaine":
      if (v[0] === "positifs" || v[0] === "strict") return [tx("C'est le radicande qui doit être positif, pas "), lx("x"), tx(".")];
      if (v[0] === "entre") return [tx("Entre ses racines, le trinôme est négatif (son premier coefficient est positif) : la racine n'y existe pas.")];
      if (v[0] === "ouvert") return [tx("Les racines du radicande sont dans le domaine : "), lx("\\sqrt{0}=0"), tx(" existe.")];
      if (v[0] === "ferme") return [tx("La racine est au dénominateur : en "), lx("\\pm k"), tx(", on diviserait par 0.")];
      if (v[0] === "prive") return [tx("Entre "), lx("-k"), tx(" et "), lx("k"), tx(", le radicande est négatif : la racine n'existe pas.")];
      return [tx("Étudie le signe du radicande.")];
    case "limites":
    case "horizontales": {
      const a = lu(v[0]);
      const b = lu(v[1]);
      const [ap, am] = attendu(e, phase);
      if (a !== null && b !== null && memeValeur(a, b) && !memeValeur(ap.v, am.v)) return [tx("En "), lx("-\\infty"), tx(", "), lx("\\sqrt{x^{2}}=|x|=-x"), tx(" : le résultat n'est pas le même qu'en "), lx("+\\infty"), tx(".")];
      if (a !== null && b !== null && memeValeur(a, am.v) && memeValeur(b, ap.v)) return [tx("Tu as échangé "), lx("+\\infty"), tx(" et "), lx("-\\infty"), tx(".")];
      if (e.variante === "affineRacine") {
        if ((e.plus.m === 0 && a !== null && !fini(a) && !Number.isNaN(a)) || (e.moins.m === 0 && b !== null && !fini(b) && !Number.isNaN(b)))
          return [tx("Le coefficient de "), lx("x"), tx(" s'annule de ce côté : c'est une forme "), lx("\\infty-\\infty"), tx(". Multiplie par l'expression conjuguée.")];
        if ((e.plus.m !== 0 && fini(a)) || (e.moins.m !== 0 && fini(b))) return [tx("De ce côté, le coefficient de "), lx("x"), tx(" ne s'annule pas : la limite est infinie.")];
      }
      return null;
    }
    case "cauchyPlus":
    case "cauchyMoins": {
      if (e.variante !== "affineRacine") return null;
      const c = phase === "cauchyPlus" ? e.plus : e.moins;
      const autre = phase === "cauchyPlus" ? e.moins : e.plus;
      const m = lu(v[0]);
      const p = lu(v[1]);
      if (m !== null && memeValeur(m, phase === "cauchyPlus" ? e.alpha - e.s * e.c : e.alpha + e.s * e.c) && !memeValeur(m, c.m)) return [tx(phase === "cauchyMoins" ? "En −∞, " : "En +∞, "), lx(phase === "cauchyMoins" ? "\\sqrt{x^{2}}=-x" : "\\sqrt{x^{2}}=x"), tx(" : le signe devant "), lx(`${e.c === 1 ? "" : e.c}x`), tx(" change.")];
      if (p !== null && memeValeur(p, e.beta) && !memeValeur(p, c.p.n / c.p.d)) return [tx("Il manque une partie : "), lx("f(x)-mx"), tx(" contient encore une forme "), lx("\\infty-\\infty"), tx(", qui tend vers un nombre non nul.")];
      if (p !== null && memeValeur(p, autre.p.n / autre.p.d) && !memeValeur(p, c.p.n / c.p.d)) return [tx("Attention au signe du terme venant de la racine : il change entre "), lx("+\\infty"), tx(" et "), lx("-\\infty"), tx(".")];
      return null;
    }
    case "verticales": {
      const a = lu(v[0]);
      const b = lu(v[1]);
      if (fini(a) || fini(b)) return [tx("Le numérateur ne tend pas vers 0 : ce n'est pas une forme 0 ⁄ 0, mais « nombre ⁄ 0⁺ ». La limite est infinie.")];
      if (e.variante === "quotientRacine" && (a === -e.limK.v || b === -e.limMoinsK.v)) return [tx("Le dénominateur est une racine : il tend vers "), lx("0^{+}"), tx(". Le signe vient du numérateur seul.")];
      return null;
    }
  }
}
