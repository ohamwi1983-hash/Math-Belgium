import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { aDesDecimales, contientPi, decimalesEcrites, formeFractionPi, lireDegres, lireEntier, lireNombre, lireRadians, pgcd, qVal } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceDR } from "../index";
import { valeurX } from "../index";
import { bonneOption, estChoix, mode } from "../ui/format";
import type { PhaseDR } from "../ui/format";

/**
 * Couche B — vérification de `56gen43`. Mesures en radians lues avec π, fractions, √, décimales
 * (`lireRadians`), degrés avec ou sans « ° » (`lireDegres`). Fraction de π juste mais non simplifiée,
 * ou écrite avec des décimales : à reprendre, sans tentative. Valeur décimale proche d'une valeur
 * exacte attendue, ou arrondi trop court : message, sans tentative.
 */

type E = ExerciceDR;
type P = PhaseDR;
const EPS = 1e-9;
const TOL4 = 1.1e-4;
const TOL2 = 0.0051;

/** Valeur attendue (nombre) des écrans à champ. */
export function valeurAttendue(e: E, p: P): number {
  switch (p) {
    case "mesure":
      return e.variante === "versRadians" ? e.rad : e.variante === "versDegres" ? e.degres : NaN;
    case "tours":
      return e.variante === "principale" ? e.k : NaN;
    case "principale":
      return e.variante === "principale" ? e.alpha : NaN;
    case "difference":
      return e.variante === "memeAngle" ? qVal(e.diffQ) * Math.PI : NaN;
    case "quotient":
      return e.variante === "memeAngle" ? qVal(e.quotientQ) : NaN;
    default:
      return NaN;
  }
}

/** La réponse attendue est-elle exacte (fraction de π, entier, degrés exacts) ? */
function attenduExact(e: E, p: P): boolean {
  if (p === "mesure") return e.variante === "versRadians" || e.variante === "versDegres" ? e.exact : true;
  if (p === "principale") return e.variante === "principale" ? e.exact : true;
  return true;
}

function lire(e: E, p: P, texte: string): number | null {
  if (p === "tours") return lireEntier(texte);
  if (p === "mesure" && e.variante === "versDegres") return lireDegres(texte);
  if (p === "quotient") return lireNombre(texte);
  return lireRadians(texte);
}

function juste(e: E, p: P, v: number): boolean {
  const c = valeurAttendue(e, p);
  if (attenduExact(e, p)) return Math.abs(v - c) < EPS * Math.max(1, Math.abs(c));
  return Math.abs(v - c) <= (p === "mesure" && e.variante === "versDegres" ? TOL2 : TOL4);
}

export function diagnostiquer(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    const m = mode(e, p);
    if (m.type !== "choix" || !m.options.some((o) => o.id === brut)) return ["parse_error"];
    return [brut === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
  const v = lire(e, p, brut);
  if (v === null) return ["parse_error"];
  return [juste(e, p, v) ? "correct" : "not_equivalent"];
}

/** Fraction de π juste en valeur mais non simplifiée (ou écrite avec des décimales). */
export function aReprendre(e: E, p: P, valeurs: string[]): Frag[] | null {
  const doitEtreIrreductible = (p === "mesure" && e.variante === "versRadians" && e.exact) || (p === "principale" && e.variante === "principale" && e.exact);
  if (!doitEtreIrreductible) return null;
  const brut = valeurs[0] ?? "";
  const v = lireRadians(brut);
  if (v === null || !juste(e, p, v)) return null;
  const f = formeFractionPi(brut);
  if (f && pgcd(f.n, f.d) !== 1) return [tx("C'est la bonne valeur, mais la fraction n'est pas irréductible : simplifie-la. Cette saisie ne compte pas comme une tentative.")];
  if (aDesDecimales(brut)) return [tx("C'est la bonne valeur : écris-la avec une fraction de "), lx("\\pi"), tx(", sans virgule. Cette saisie ne compte pas comme une tentative.")];
  return null;
}

/** Valeur approchée quand l'exact est demandé, arrondi trop court, ou degrés au lieu de radians. */
export function approchee(e: E, p: P, valeurs: string[]): string | null {
  if (estChoix(e, p) || p === "tours" || p === "quotient") return null;
  const brut = valeurs[0] ?? "";
  const v = lire(e, p, brut);
  if (v === null || juste(e, p, v)) return null;
  const c = valeurAttendue(e, p);
  if (attenduExact(e, p)) {
    if (p !== "mesure" || e.variante !== "versDegres") {
      if (!contientPi(brut) && Math.abs(v - c) < 0.01) return "C'est une valeur approchée : donne la valeur exacte, avec π (par exemple 5π/6). Cette saisie ne compte pas comme une tentative.";
    }
    return null;
  }
  const degres = p === "mesure" && e.variante === "versDegres";
  if (Math.abs(v - c) < (degres ? 0.06 : 0.006) && decimalesEcrites(brut) < (degres ? 2 : 4)) return degres ? "Arrondi trop court : donne la mesure au centième (deux décimales). Cette saisie ne compte pas comme une tentative." : "Arrondi trop court : donne quatre décimales. Cette saisie ne compte pas comme une tentative.";
  return null;
}

const proche = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** Message ciblé sur une erreur du cours trahie par la réponse fausse (jamais la réponse). */
export function piege(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (diagnostiquer(e, p, valeurs)[0] !== "not_equivalent") return null;
  const brut = valeurs[0] ?? "";
  if (estChoix(e, p)) {
    if (p === "facteur") {
      if (brut === "180pi" || brut === "pi180") return [tx("Vérifie avec un angle connu : 180° doit donner π rad, et π rad doit redonner 180°.")];
      return [tx("Un demi-tour mesure 180°, pas 360° : c'est 180° qui correspond à "), lx("\\pi"), tx(".")];
    }
    if (p === "quadrant") return [tx("Regarde le signe de la mesure principale : positive, le point est en haut ; négative, il est en bas.")];
    return [tx("Seul compte le nombre trouvé à l'écran précédent : un entier veut dire un nombre entier de tours.")];
  }
  const v = lire(e, p, brut);
  if (v === null) return null;
  const c = valeurAttendue(e, p);
  switch (p) {
    case "mesure":
      if (proche(v, -c)) return [tx("Attention au signe : un angle négatif garde une mesure négative.")];
      if (e.variante === "versRadians" && proche(v, (e.degres * 180) / Math.PI, 1e-3)) return [tx("Tu as multiplié par "), lx("\\dfrac{180}{\\pi}"), tx(" : ce facteur sert à passer des radians aux degrés.")];
      if (e.variante === "versDegres" && proche(v, (valeurRad(e) * Math.PI) / 180, 1e-3)) return [tx("Tu as multiplié par "), lx("\\dfrac{\\pi}{180}"), tx(" : ce facteur sert à passer des degrés aux radians.")];
      return null;
    case "tours":
      if (e.variante === "principale" && v === -e.k) return [tx("Attention au signe de k : "), lx("x=\\alpha+k\\cdot 2\\pi"), tx(". Si x est plus grand que α, k est positif.")];
      return [tx("Avec ce k, la mesure obtenue ne tombe pas entre "), lx("-\\pi"), tx(" et "), lx("\\pi"), tx(".")];
    case "principale": {
      if (e.variante !== "principale") return null;
      const tours = (v - valeurX(e)) / (2 * Math.PI);
      if (Math.abs(tours - Math.round(tours)) < 1e-6 || (!e.exact && Math.abs(tours - Math.round(tours)) < 1e-4)) return [tx("Cette mesure repère bien le même point, mais elle n'est pas dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(" : retire ou ajoute encore un tour de "), lx("2\\pi"), tx(".")];
      return [tx("Calcule "), lx("x-k\\cdot 2\\pi"), tx(" avec le k trouvé.")];
    }
    case "difference":
      if (proche(v, -c)) return [tx("Tu as calculé "), lx("a-b"), tx(" : c'est "), lx("b-a"), tx(" qui est demandé.")];
      return [tx("Soustrais les numérateurs, en gardant le dénominateur commun.")];
    case "quotient":
      if (e.variante === "memeAngle" && proche(v, qVal(e.diffQ))) return [tx("Tu as divisé par "), lx("\\pi"), tx(" seulement : un tour mesure "), lx("2\\pi"), tx(".")];
      return null;
    default:
      return null;
  }
}

function valeurRad(e: E): number {
  return e.variante === "versDegres" ? (e.exact ? qVal(e.radQ) * Math.PI : e.radDec) : 0;
}
