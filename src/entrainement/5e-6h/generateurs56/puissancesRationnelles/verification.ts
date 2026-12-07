import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { valF } from "../../commun56/fraction56";
import { lireFonction, lireNombreD, memesValeurs, proche } from "../communDerivees56";
import type { ExercicePuissances } from "./index";
import { expL } from "./index";
import type { PhasePuissances } from "./format";
import { bonneOption } from "./format";

/**
 * Vérification de `56gen102`. Exposants et valeurs : nombres exacts (fraction, décimal exact) ; une valeur décimale
 * approchée d'une fraction non décimale est refusée SANS tentative (`approchee`). Expressions en x comparées en six
 * points x > 0 ; l'écran « avec un radical » refuse SANS tentative une réponse juste écrite sans racine (`aReprendre`).
 */

type E = ExercicePuissances;
type P = PhasePuissances;

export const POINTS_POSITIFS = [0.37, 0.81, 1.21, 2.6, 4.3, 5.9];

/** Exposant ou valeur attendue sur un écran à un nombre. */
function nombreAttendu(e: E, p: P): number {
  if (p === "exposant") return e.variante === "calculer" ? e.calcul!.r : valF(e.deriver!.r);
  if (p === "valeur") return valF(e.calcul!.valeur);
  return valF(e.ecrire!.r);
}

const cibleRadical = (e: E) => (x: number) => Math.pow(x, valF(e.ecrire!.s));
const cibleDerivee = (e: E) => (x: number) => valF(e.deriver!.coefD) * Math.pow(x, valF(e.deriver!.rD));

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "vf1" || p === "vf2") return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  if (p === "versRadical" || p === "derivee") {
    const f = lireFonction(v[0] ?? "");
    if (f === null) return ["parse_error"];
    if (f === "autre") return ["not_equivalent"];
    return [memesValeurs(f, p === "derivee" ? cibleDerivee(e) : cibleRadical(e), POINTS_POSITIFS, 5) ? "correct" : "not_equivalent"];
  }
  const x = lireNombreD(v[0] ?? "");
  if (x === null) return ["parse_error"];
  return [proche(x, nombreAttendu(e, p)) ? "correct" : "not_equivalent"];
}

/** « 0,636 » pour 7/11 : décimal proche, mais pas exact. */
export function approchee(e: E, p: P, v: string[]): string | null {
  if (p === "vf1" || p === "vf2" || p === "versRadical" || p === "derivee") return null;
  const t = (v[0] ?? "").trim().replace(/^.*=/, "").trim();
  if (!/^[-−]?\d+[.,]\d+$/.test(t)) return null;
  const x = Number(t.replace(",", ".").replace("−", "-"));
  const att = nombreAttendu(e, p);
  if (proche(x, att) || Math.abs(x - att) > 0.01 * Math.max(1, Math.abs(att))) return null;
  return "C'est une valeur approchée : on demande la valeur exacte (une fraction, comme 7/11). Cette saisie ne compte pas comme une tentative.";
}

/** Réponse juste écrite sans radical (« x^(3/4) » recopié) : à reprendre, sans tentative. */
export function aReprendre(e: E, p: P, v: string[]): Frag[] | null {
  if (p !== "versRadical") return null;
  if (/√|∛|∜|sqrt|cbrt|rac|racine/i.test(v[0] ?? "")) return null;
  // Seulement une réponse JUSTE en valeur (le socle appelle `aReprendre` avant le verdict) : une réponse fausse sans
  // racine reste une réponse fausse (une tentative, message ciblé éventuel), jamais « C'est juste en valeur ».
  if (!diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  return [tx("C'est juste en valeur, mais il faut écrire "), lx("g(x)"), tx(" avec une racine (√, ∛, ∜, ou rac5(…) pour la racine cinquième), sans exposant fractionnaire.")];
}

const egalA = (s: string, att: number) => {
  const x = lireNombreD(s);
  return x !== null && proche(x, att);
};

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  const s = v[0] ?? "";
  switch (p) {
    case "exposant": {
      if (e.variante === "calculer") {
        const c = e.calcul!;
        if (c.rFaux.some((r) => egalA(s, r))) return c.forme === "produitRadicaux" || c.forme === "quotientRadicaux" ? [tx("Même base : on additionne (ou on soustrait) les exposants, on ne les multiplie pas.")] : [tx("Puissance d'une puissance : on multiplie les exposants. Vérifie aussi les signes.")];
        if (egalA(s, -c.r)) return [tx("Attention au signe de l'exposant : un inverse change le signe.")];
        return [tx("Écris d'abord chaque nombre comme une puissance de "), lx(`${c.k}`), tx(".")];
      }
      const dv = e.deriver!;
      if (egalA(s, dv.n / dv.m) || egalA(s, -dv.n / dv.m)) return [tx("L'indice de la racine va au dénominateur de l'exposant : "), lx(`\\sqrt[n]{x^{m}}=x^{\\frac{m}{n}}`), tx(".")];
      if (dv.forme === "inverse" && egalA(s, -valF(dv.r))) return [tx("Le quotient "), lx("\\dfrac{1}{x^{p}}"), tx(" s'écrit "), lx("x^{-p}"), tx(" : l'exposant est négatif.")];
      if (dv.forme === "produit" && egalA(s, valF(dv.r) - dv.a)) return [tx("N'oublie pas le facteur "), lx(dv.a === 1 ? "x" : `x^{${dv.a}}`), tx(" : on additionne les exposants.")];
      return null;
    }
    case "valeur": {
      const c = e.calcul!;
      const x = lireNombreD(s);
      if (x !== null && c.r < 0 && proche(x, -Math.pow(c.k, -c.r))) return [tx("Un exposant négatif donne un inverse, pas un nombre négatif.")];
      if (x !== null && c.r < 0 && proche(x, Math.pow(c.k, -c.r))) return [tx("L'exposant est négatif : il faut prendre l'inverse.")];
      return [tx("Calcule "), lx(`${c.k}^{${c.r}}`), tx(" pas à pas.")];
    }
    case "versPuissance": {
      const w = e.ecrire!;
      if (w.rFaux.some((r) => egalA(s, r))) return [tx("Revois la règle utilisée : l'indice de la racine va au dénominateur, et l'on additionne les exposants d'un produit.")];
      if (egalA(s, -valF(w.r))) return [tx("Attention au signe de l'exposant.")];
      return null;
    }
    case "versRadical": {
      const f = lireFonction(s);
      const w = e.ecrire!;
      if (typeof f === "function" && memesValeurs(f, (x) => Math.pow(x, w.s.d / w.s.n), [0.37, 1.21, 2.6, 4.3, 5.9], 4)) return [tx("Tu as échangé l'indice et la puissance : le dénominateur "), lx(`${w.s.d}`), tx(" est l'indice de la racine.")];
      if (typeof f === "function" && memesValeurs(f, (x) => Math.pow(x, -valF(w.s)), [0.37, 1.21, 2.6, 4.3, 5.9], 4)) return [tx("Attention au signe de l'exposant : un exposant négatif donne un inverse.")];
      return null;
    }
    case "derivee": {
      const f = lireFonction(s);
      const dv = e.deriver!;
      if (typeof f !== "function") return null;
      const r = valF(dv.r);
      const c = valF(dv.coef);
      const essai = (g: (x: number) => number) => memesValeurs(f, g, [0.37, 1.21, 2.6, 4.3, 5.9], 4);
      if (essai((x) => c * Math.pow(x, r - 1))) return [tx("Il manque le facteur "), lx(expL(dv.r)), tx(" : "), lx("\\left(x^{r}\\right)'=r\\,x^{r-1}"), tx(". On n'oublie jamais de multiplier par l'exposant.")];
      if (essai((x) => c * r * Math.pow(x, r + 1))) return [tx("L'exposant diminue de 1, il n'augmente pas : "), lx("r-1"), tx(".")];
      if (essai((x) => c * r * Math.pow(x, 1 - r)) || essai((x) => -c * r * Math.pow(x, r - 1))) return [tx("Attention aux signes : calcule "), lx(`${expL(dv.r)}-1`), tx(" avec soin.")];
      return null;
    }
    case "vf1":
    case "vf2":
      return [tx("Relis la règle utilisée, ou essaie avec un nombre.")];
  }
}
