import type { StatutVerification } from "../../../moteur/statutVerification";
import { lx, tx } from "../../../ui5e/ecransTrigo.types";
import type { Frag } from "../../../ui5e/ecransTrigo.types";
import { contient, egaux, intersection, intervalle, lireEnsemble, normaliser } from "../../../moteur5e/ensemblesReels";
import { lireFonctionX } from "../../../moteur5e/lectureLimitesLotG";
import { lireListe56, lireNombre56 } from "../../../../5e-6h/commun56/lecture56";
import { aucun, nExistePas } from "../../../../5e-6h/generateurs56/communRbarre56";
import type { ExerciceOF } from "../index";
import { evaluerCombinaison } from "../index";
import { bonneOption, estChoix, fEn, gEn, mode, normaliserEnsemble, valeurGraphe } from "../ui/format";
import type { PhaseOF } from "../ui/format";

/**
 * Couche B — vérification de `5gen83` (copie 5e (4h) de `56gen66`, logique identique). Domaine lu par `ensemblesReels.lireEnsemble` (intervalles, ∪,
 * ℝ ∖ {…}, ℝ₀, ℝ⁺) et comparé comme ENSEMBLE ; crochet fermé sur un infini ou intervalle à l'envers : à
 * reprendre, sans tentative. Zéros : liste dans un ordre libre (« 2 ; −1 », « x = 2 ou x = −1 », « {2 ; −1} »)
 * ou « aucun ». Expression : comparée en plusieurs points du domaine (toute écriture équivalente). Valeur
 * lue sur les courbes : nombre exact, ou « n'existe pas ». Illisible : aucune tentative.
 */

type E = ExerciceOF;
type P = PhaseOF;

const POINTS = [-3.7, -1.3, 0.6, 1.9, 2.7, 5.3];

/** Liste de zéros tapée ; `[]` pour « aucun », `null` si illisible. */
export function lireZeros(texte: string): number[] | null {
  if (aucun(texte)) return [];
  const t = (texte ?? "").trim().replace(/^\s*\{/, "").replace(/\}\s*$/, "");
  if (t === "") return null;
  return lireListe56(t);
}

function memesNombres(a: number[], b: number[]): boolean {
  const u = [...new Set(a.map((x) => Math.round(x * 1e9) / 1e9))].sort((x, y) => x - y);
  const v = [...new Set(b)].sort((x, y) => x - y);
  return u.length === v.length && u.every((x, i) => Math.abs(x - v[i]) < 1e-9);
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  if (e.variante === "graphes") {
    const att = valeurGraphe(e, p);
    if (nExistePas(brut)) return [att === null ? "correct" : "not_equivalent"];
    const v = lireNombre56(brut);
    if (v === null) return ["parse_error"];
    return [att !== null && Math.abs(v - att) < 1e-9 ? "correct" : "not_equivalent"];
  }
  if (p === "domaine") {
    const l = lireEnsemble(normaliserEnsemble(brut));
    if (!l) return ["parse_error"];
    if (l.defauts.length > 0) return ["not_equivalent"];
    return [egaux(l.ensemble, e.domaine) ? "correct" : "not_equivalent"];
  }
  if (p === "zeros") {
    const z = lireZeros(brut);
    if (z === null) return ["parse_error"];
    return [memesNombres(z, e.zeros) ? "correct" : "not_equivalent"];
  }
  // expression
  if (e.variante !== "expressions") return ["parse_error"];
  const fn = lireFonctionX(brut);
  if (!fn) return ["parse_error"];
  const pts = POINTS.filter((x) => Number.isFinite(evaluerCombinaison(e, x)));
  const ok = pts.every((x) => {
    const u = fn(x);
    const v = evaluerCombinaison(e, x);
    return Number.isFinite(u) && Math.abs(u - v) <= 1e-7 * Math.max(1, Math.abs(v));
  });
  return [ok ? "correct" : "not_equivalent"];
}

/** Ensemble lisible mais mal écrit (crochet fermé sur un infini, intervalle à l'envers). */
export function aReprendre(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (p !== "domaine" || e.variante === "graphes") return null;
  const l = lireEnsemble(normaliserEnsemble(valeurs[0] ?? ""));
  if (!l || l.defauts.length === 0) return null;
  if (l.defauts.includes("infiniFerme")) return [tx("Un infini n'est jamais atteint : le crochet est toujours ouvert de son côté, comme dans "), lx("[0\\,;+\\infty\\mathclose{[}"), tx(". Cette saisie ne compte pas comme une tentative.")];
  return [tx("Dans un intervalle, la borne de gauche doit être la plus petite. Cette saisie ne compte pas comme une tentative.")];
}

export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  if (e.variante === "graphes") {
    const x = p === "somme" ? e.xSomme : p === "produit" ? e.xProduit : e.xQuotient;
    const fx = fEn(e, x);
    const gx = gEn(e, x);
    if (p === "quotient" && !e.quotientExiste) return [tx("Lis g en "), lx(`${x}`), tx(" : on ne peut pas diviser par 0.")];
    if (p === "quotient" && nExistePas(brut)) return [tx("g ne s'annule pas en "), lx(`${x}`), tx(" : le quotient existe.")];
    const v = lireNombre56(brut);
    if (v === null) return null;
    if (p === "quotient" && gx !== 0 && fx !== 0 && Math.abs(v - gx / fx) < 1e-9) return [tx("Tu as calculé g sur f : c'est f sur g qui est demandé.")];
    if (p === "produit" && Math.abs(v - (fx + gx)) < 1e-9) return [tx("Tu as additionné : c'est un produit qui est demandé.")];
    if (p === "somme" && Math.abs(v - (fx - gx)) < 1e-9) return [tx("Tu as soustrait : c'est une somme qui est demandée.")];
    return [tx("Relis les deux valeurs sur le quadrillage : chaque courbe à la verticale de "), lx(`x=${x}`), tx(".")];
  }
  if (p === "zeros" && estChoix(e, p)) {
    if (brut === "union") return [tx("En un zéro de f qui n'est pas un zéro de g, f(x) + g(x) = g(x), qui n'est pas nul : ce n'est pas un zéro de f + g.")];
    if (brut === "communs") return [tx("Ailleurs, f(x) et g(x) peuvent être opposés (2 et −2, par exemple) : on ne peut pas dire « aucun autre ».")];
    return [tx("Un zéro commun annule les deux termes. Et ailleurs, f(x) et g(x) pourraient être opposés : on ne peut pas dire « aucun ».")];
  }
  if (p === "domaine") {
    const l = lireEnsemble(normaliserEnsemble(brut));
    if (!l) return null;
    if (e.variante === "domaines") {
      const reunion = normaliser([intervalle(e.a, true, e.b, true), intervalle(e.c, true, e.d, true)]);
      const inter = intersection([intervalle(e.a, true, e.b, true)], [intervalle(e.c, true, e.d, true)]);
      if (egaux(l.ensemble, reunion)) return [tx("C'est la réunion des domaines : la fonction n'existe que là où f et g existent toutes les deux.")];
      if (e.op === "quotient" && egaux(l.ensemble, inter)) return [tx("Le quotient n'existe pas là où g s'annule : retire ces nombres.")];
      if (e.op !== "quotient" && !egaux(l.ensemble, inter)) return [tx("Seul un quotient perd des points : pour une somme ou un produit, garde toute l'intersection des domaines.")];
      return null;
    }
    if (e.variante === "expressions") {
      if (e.combinaison === "fFoisH" && !contient(l.ensemble, 0)) return [tx("En 0, la racine existe : elle vaut 0.")];
      if ((e.combinaison === "fSurH" || e.combinaison === "gFoisH") && contient(l.ensemble, 0)) return [tx("En 0, on ne peut pas : une racine nulle au dénominateur, ou g qui n'existe pas.")];
      if ((e.combinaison === "fPlusG" || e.combinaison === "fFoisG") && contient(l.ensemble, 0)) return [tx("g n'existe pas en 0 : 0 n'est pas dans le domaine.")];
      if (e.combinaison === "iSurF" && contient(l.ensemble, -e.alpha)) return [tx("Le dénominateur f(x) s'annule en "), lx(`${-e.alpha}`), tx(".")];
      if (contient(l.ensemble, -1) && (e.combinaison === "fSurH" || e.combinaison === "fFoisH" || e.combinaison === "gFoisH")) return [tx("La racine carrée n'existe pas pour un nombre négatif.")];
    }
    return null;
  }
  if (p === "zeros") {
    const z = lireZeros(brut);
    if (!z) return null;
    const horsDomaine = z.filter((x) => !contient(e.domaine, x));
    if (horsDomaine.length > 0) return [tx("Le nombre "), lx(`${horsDomaine[0]}`), tx(" n'est pas dans le domaine : ce ne peut pas être un zéro.")];
    if (e.variante === "domaines" && e.op === "produit" && z.length < e.zeros.length) return [tx("Un produit est nul dès qu'un des facteurs est nul : pense aux zéros de f et à ceux de g.")];
    if (z.length < e.zeros.length) return [tx("Il en manque : résous complètement l'équation.")];
    return null;
  }
  return [tx("Remplace chaque fonction par son expression, sans oublier les parenthèses.")];
}
