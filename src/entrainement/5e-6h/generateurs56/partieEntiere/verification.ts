import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { egaux, lireEnsemble } from "../../../5e-4h/moteur5e/ensemblesReels";
import { lireNombre56 } from "../../commun56/lecture56";
import { valF } from "../../commun56/fraction56";
import { lireValeurLimite, memeValeur } from "../communLimitesCalcul/outils";
import { piegeConclusion } from "../communContinuite";
import type { ExercicePartieEntiere } from "./index";
import { aL } from "./index";
import type { PhasePartieEntiere } from "./format";
import { argL, nomF } from "./format";

/**
 * Vérification de `56gen77`. Parties entières : entiers ; ensemble construit lu par `lireEnsemble` (crochets exacts) ;
 * limites : nombre exact, ±∞ ou « pas de limite » (boutons) ; conclusion : choix. Illisible → `parse_error`.
 */

type E = ExercicePartieEntiere;
type P = PhasePartieEntiere;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "conclusion") return [v[0] === e.verdict ? "correct" : "not_equivalent"];
  if (p === "images")
    return e.images.map((im, i) => {
      const x = lireNombre56(v[i] ?? "");
      if (x === null) return "parse_error";
      return Math.abs(x - im.e) < 1e-9 ? "correct" : "not_equivalent";
    });
  if (p === "equation") {
    const l = lireEnsemble(v[0] ?? "");
    if (!l) return ["parse_error"];
    if (l.defauts.length) return ["not_equivalent"];
    return [egaux(l.ensemble, [e.solution]) ? "correct" : "not_equivalent"];
  }
  return [e.gauche, e.droite].map((att, i) => {
    const x = lireValeurLimite(v[i] ?? "");
    if (x === null) return "parse_error";
    return memeValeur(x, valF(att)) ? "correct" : "not_equivalent";
  });
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  if (p === "conclusion") return piegeConclusion(v[0] ?? "", e.verdict, aL(e), nomF(e));
  if (p === "images") {
    const xs = v.map((s) => lireNombre56(s ?? ""));
    if (xs.some((x) => x !== null && !Number.isInteger(x))) return [tx("Une partie entière est toujours un nombre entier.")];
    const neg = xs[1];
    if (neg !== null && d[1] !== "correct" && neg === e.images[1].e + 1) return [tx("Pour un nombre négatif, la partie entière n'est pas le nombre écrit avant la virgule : "), lx(`E(${e.images[1].l})`), tx(" doit être plus petit que ce nombre.")];
    const irr = xs[2];
    if (irr !== null && d[2] !== "correct" && e.images[2].v < 0 && irr === e.images[2].e + 1) return [tx("Le nombre est négatif : prends l'entier juste en dessous.")];
    return null;
  }
  if (p === "equation") {
    const l = lireEnsemble(v[0] ?? "");
    if (!l) return null;
    if (l.ensemble.length === 1 && Math.abs(l.ensemble[0].g - e.solution.g) < 1e-9 && Math.abs(l.ensemble[0].d - e.solution.d) < 1e-9) return [tx("Les bornes sont justes : regarde les crochets. La borne de "), lx(`${e.k}`), tx(" est comprise, celle de "), lx(`${e.k + 1}`), tx(" ne l'est pas.")];
    if (l.ensemble.length === 1 && l.ensemble[0].g === e.k && l.ensemble[0].d === e.k + 1 && e.variante === "D") return [tx("Ce sont les valeurs de "), lx(argL(e)), tx(", pas celles de "), lx("x"), tx(" : isole encore "), lx("x"), tx(".")];
    if (l.ensemble.length === 1 && l.ensemble[0].gF && !l.ensemble[0].dF && e.p < 0) return [tx("En divisant par un nombre négatif, le sens des inégalités change : les crochets aussi.")];
    return null;
  }
  const g = lireValeurLimite(v[0] ?? "");
  const dr = lireValeurLimite(v[1] ?? "");
  if (g === null || dr === null) return null;
  if (e.aD === 0 && g === dr) return [tx("Juste avant "), lx(aL(e)), tx(" et juste après, "), lx(nomF(e)), tx(" ne prend pas la même valeur : regarde le saut de l'escalier.")];
  if (Number.isNaN(g) || Number.isNaN(dr)) return [tx("Les valeurs de "), lx(`${nomF(e)}(x)`), tx(" se rapprochent bien d'un nombre de chaque côté : la limite d'un côté existe.")];
  return null;
}
