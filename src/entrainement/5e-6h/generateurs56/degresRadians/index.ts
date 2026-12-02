import { entre, parmi, pgcd, q, qVal } from "../communTrigo56/outilsTrigo56";
import type { Q } from "../communTrigo56/outilsTrigo56";

/**
 * `56gen43` — « Degrés, radians et mesure principale » (5e (6h), « Fonctions trigonométriques », point 5
 * `cercle-radian`, manuel ex. 2 et 7, exploration 3 c, synthèse 4). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`).
 * - `versRadians` : degrés → radians ; exact (fraction de π irréductible, 215° = 43π/36) trois fois sur
 *   quatre, sinon décimal (234,15° ≈ 4,0867 rad, au dix-millième).
 * - `versDegres` : radians → degrés ; fraction de π (16π/5 = 576°) ou décimal (1,37 rad ≈ 78,50°).
 * - `principale` : x = α + k·2π, α dans ]−π ; π] ; quadrant du point image tiré au quart AVANT les
 *   nombres (jamais sur un axe) ; exact (17π/6 → 5π/6) ou décimal (−5,175 → 1,1082).
 * - `memeAngle` : a et b mesurent-ils le même angle orienté ? b − a, (b − a)/(2π), verdict ; verdict
 *   tiré à parts égales AVANT les nombres (un « non » sur trois : b − a multiple impair de π).
 */

export type VarianteDR = "versRadians" | "versDegres" | "principale" | "memeAngle";
export type IdVarianteDR = VarianteDR;
export type Quadrant = 1 | 2 | 3 | 4;

interface Base {
  cleCollecteur: string;
}

export interface ExerciceVersRadians extends Base {
  variante: "versRadians";
  exact: boolean;
  /** Mesure en degrés (entière si exact, deux décimales sinon). */
  degres: number;
  /** Mesure en radians, coefficient de π réduit (exact). */
  radQ: Q;
  rad: number;
}

export interface ExerciceVersDegres extends Base {
  variante: "versDegres";
  exact: boolean;
  /** Mesure donnée : coefficient de π réduit (exact) ; sinon `radDec`. */
  radQ: Q;
  radDec: number;
  degres: number;
}

export interface ExercicePrincipale extends Base {
  variante: "principale";
  exact: boolean;
  /** x = xQ·π (exact) ou xDec (décimal, trois décimales). */
  xQ: Q;
  xDec: number;
  k: number;
  /** α = alphaQ·π (exact) ; `alpha` : valeur numérique dans tous les cas. */
  alphaQ: Q;
  alpha: number;
  quadrant: Quadrant;
}

export interface ExerciceMemeAngle extends Base {
  variante: "memeAngle";
  /** a = na·π/den, b = nb·π/den (écritures NON réduites, même dénominateur, comme le manuel). */
  den: number;
  na: number;
  nb: number;
  oui: boolean;
  /** (b − a)/π réduit. */
  diffQ: Q;
  /** (b − a)/(2π) réduit. */
  quotientQ: Q;
}

export type ExerciceDR = ExerciceVersRadians | ExerciceVersDegres | ExercicePrincipale | ExerciceMemeAngle;

export const valeurX = (e: ExercicePrincipale): number => (e.exact ? qVal(e.xQ) * Math.PI : e.xDec);
export const valeurA = (e: ExerciceMemeAngle): number => (e.na / e.den) * Math.PI;
export const valeurB = (e: ExerciceMemeAngle): number => (e.nb / e.den) * Math.PI;

export function quadrantDe(x: number): Quadrant | null {
  const c = Math.cos(x);
  const s = Math.sin(x);
  if (Math.abs(c) < 1e-9 || Math.abs(s) < 1e-9) return null;
  return c > 0 ? (s > 0 ? 1 : 4) : s > 0 ? 2 : 3;
}

function construireVersRadians(): ExerciceVersRadians {
  const exact = Math.random() < 0.75;
  for (;;) {
    const negatif = Math.random() < 0.25;
    let d: number;
    if (exact) {
      const type = Math.random();
      d = type < 0.5 ? 5 * entre(1, 71) : type < 0.75 ? entre(361, 1100) : entre(1, 359);
      if (d % 90 === 0) continue;
    } else {
      d = entre(1000, 40000) / 100;
      if (Math.round(d * 100) % 10 === 0) continue; // deux décimales vraiment écrites (234,15)
    }
    if (negatif) d = -d;
    const radQ = exact ? q(d, 180) : q(0, 1);
    const rad = (d * Math.PI) / 180;
    return { variante: "versRadians", exact, degres: d, radQ, rad, cleCollecteur: `versRadians/${exact ? "exact" : "decimal"}/${negatif ? "neg" : "pos"}` };
  }
}

const DENOMINATEURS_DEG = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 36];

function construireVersDegres(): ExerciceVersDegres {
  const exact = Math.random() < 0.75;
  for (;;) {
    const negatif = Math.random() < 1 / 3;
    if (exact) {
      const den = parmi(DENOMINATEURS_DEG);
      const n = entre(1, Math.floor(4.5 * den));
      if (pgcd(n, den) !== 1) continue;
      const radQ = q(negatif ? -n : n, den);
      return { variante: "versDegres", exact, radQ, radDec: 0, degres: (180 * radQ.n) / radQ.d, cleCollecteur: `versDegres/exact/d${den}` };
    }
    const chiffres = Math.random() < 0.5 ? 2 : 3;
    const radDec = ((negatif ? -1 : 1) * entre(20 * 10 ** (chiffres - 1), 650 * 10 ** (chiffres - 2))) / 10 ** chiffres;
    if (Math.round(radDec * 10 ** chiffres) % 10 === 0) continue;
    return { variante: "versDegres", exact, radQ: q(0, 1), radDec, degres: (radDec * 180) / Math.PI, cleCollecteur: `versDegres/decimal/${chiffres}` };
  }
}

const DENOMINATEURS_PRINCIPALE = [3, 4, 5, 6, 8, 12];

function construirePrincipale(): ExercicePrincipale {
  const quadrant = entre(1, 4) as Quadrant; // tiré AVANT les nombres
  const exact = Math.random() < 0.7;
  for (;;) {
    const k = parmi([-4, -3, -2, -1, 1, 2, 3, 4]);
    if (exact) {
      const den = parmi(DENOMINATEURS_PRINCIPALE);
      const a = entre(-den + 1, den - 1);
      if (a === 0 || pgcd(a, den) !== 1) continue;
      const alphaQ = q(a, den);
      const alpha = qVal(alphaQ) * Math.PI;
      if (quadrantDe(alpha) !== quadrant) continue;
      const xQ = q(a + 2 * k * den, den);
      return { variante: "principale", exact, xQ, xDec: 0, k, alphaQ, alpha, quadrant, cleCollecteur: `principale/exact/q${quadrant}` };
    }
    if (Math.abs(k) > 3) continue;
    const base = ((quadrant - 1) * Math.PI) / 2;
    const alpha0 = base + 0.08 + Math.random() * (Math.PI / 2 - 0.16);
    const alphaP = alpha0 > Math.PI ? alpha0 - 2 * Math.PI : alpha0;
    const xDec = Math.round((alphaP + 2 * k * Math.PI) * 1000) / 1000;
    if (Math.round(xDec * 1000) % 10 === 0) continue;
    const alpha = xDec - 2 * k * Math.PI;
    if (alpha <= -Math.PI || alpha > Math.PI || quadrantDe(alpha) !== quadrant) continue;
    return { variante: "principale", exact, xQ: q(0, 1), xDec, k, alphaQ: q(0, 1), alpha, quadrant, cleCollecteur: `principale/decimal/q${quadrant}` };
  }
}

const DENOMINATEURS_MEME = [3, 4, 5, 6, 7, 9, 11, 12];

function construireMemeAngle(): ExerciceMemeAngle {
  const oui = Math.random() < 0.5; // tiré AVANT les nombres
  for (;;) {
    const den = parmi(DENOMINATEURS_MEME);
    const na = entre(-2 * den, 2 * den);
    if (na === 0 || pgcd(na, den) !== 1) continue;
    let m: number;
    let sorte: string;
    if (oui) {
      m = 2 * den * parmi([-3, -2, -1, 1, 2, 3]);
      sorte = "multiple";
    } else if (Math.random() < 1 / 3) {
      m = den * parmi([-5, -3, -1, 1, 3, 5]);
      sorte = "impair";
    } else if (Math.random() < 0.5) {
      m = 2 * den * parmi([-2, -1, 1, 2]) + parmi([-3, -2, -1, 1, 2, 3]);
      sorte = "proche";
    } else {
      m = entre(-4 * den, 4 * den);
      sorte = "quelconque";
    }
    if (m === 0 || (!oui && m % den === 0 && sorte !== "impair")) continue;
    const nb = na + m;
    if (nb === 0 || Math.abs(nb) > 6 * den) continue;
    const diffQ = q(m, den);
    const quotientQ = q(m, 2 * den);
    if ((quotientQ.d === 1) !== oui) continue;
    return { variante: "memeAngle", den, na, nb, oui, diffQ, quotientQ, cleCollecteur: `memeAngle/${oui ? "oui" : "non"}/${sorte}` };
  }
}

export const CATALOGUE_VARIANTES: { id: IdVarianteDR; label: string }[] = [
  { id: "versRadians", label: "Degrés → radians (fraction de π ou décimal)" },
  { id: "versDegres", label: "Radians → degrés" },
  { id: "principale", label: "Mesure principale dans ]−π ; π]" },
  { id: "memeAngle", label: "Deux mesures du même angle orienté ?" },
];

export function construireAvecVarianteId(id: IdVarianteDR): ExerciceDR {
  switch (id) {
    case "versRadians":
      return construireVersRadians();
    case "versDegres":
      return construireVersDegres();
    case "principale":
      return construirePrincipale();
    case "memeAngle":
      return construireMemeAngle();
  }
}

export function genererExerciceDR(): ExerciceDR {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
