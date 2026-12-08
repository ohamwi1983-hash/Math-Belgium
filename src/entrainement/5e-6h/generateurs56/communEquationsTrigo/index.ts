import type { Fr56 } from "../../commun56/fraction56";
import { addF, divF, fr56, latexF, mulF, negF, subF, valF } from "../../commun56/fraction56";
import { lireNombre56, nettoyer56, pgcd } from "../../commun56/lecture56";

/**
 * Outils communs aux générateurs 56gen122–56gen125 (5e (6h), « Équations et inéquations trigonométriques », chantier
 * GÉNÉRATEURS du 08/12/2026) : renvois au cours (points 1 à 8 du chapitre `equations-inequations-trigonometriques`),
 * tirages (`Math.random()` seul, pour `?code=`), multiples rationnels de π écrits en KaTeX, nombres EXACTS avec des
 * racines carrées (« (√6 − √2)/4 », « 2 + √3 ») et leur écriture, sinus et cosinus exacts des angles remarquables,
 * lecture d'une valeur exacte tapée (jamais de blocage de frappe : `null` = illisible, refusé SANS tentative).
 */

export const coursPoint = (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => `(cours, point ${n})`;
export const FIN = " Cette saisie ne compte pas comme une tentative.";

export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
export function entre(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}
export const pileOuFace = () => Math.random() < 0.5;
/** Mélange (Fisher–Yates) : l'ordre des options d'un choix est tiré une fois, avec l'exercice. */
export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export type { Fr56 };
export { addF, divF, fr56, latexF, mulF, negF, subF, valF };

/* ------------------------------------------------------------------------------------------------
 * Multiples rationnels de π : q·π (q rationnel).
 * ---------------------------------------------------------------------------------------------- */

/** q·π en KaTeX : « 0 », « \pi », « -\dfrac{5\pi}{6} », « 2\pi ». */
export function piL(q: Fr56): string {
  if (q.n === 0) return "0";
  const num = Math.abs(q.n) === 1 ? "\\pi" : `${Math.abs(q.n)}\\pi`;
  const s = q.n < 0 ? "-" : "";
  return q.d === 1 ? `${s}${num}` : `${s}\\dfrac{${num}}{${q.d}}`;
}
/** Même angle en écriture clavier (« 5π/6 ») : pour les messages et les tests. */
export function piT(q: Fr56): string {
  if (q.n === 0) return "0";
  const num = Math.abs(q.n) === 1 ? "π" : `${Math.abs(q.n)}π`;
  return `${q.n < 0 ? "−" : ""}${num}${q.d === 1 ? "" : `/${q.d}`}`;
}
export const piV = (q: Fr56) => valF(q) * Math.PI;

/** Angle « mixte » q·π + r (r rationnel, pour les arguments mx + p avec p entier) : valeur et KaTeX. */
export interface Mixte {
  q: Fr56;
  r: Fr56;
}
export const mixteV = (m: Mixte) => valF(m.q) * Math.PI + valF(m.r);
export function mixteL(m: Mixte): string {
  if (m.r.n === 0) return piL(m.q);
  if (m.q.n === 0) return latexF(m.r);
  const r = latexF(m.r);
  return `${piL(m.q)}${r.startsWith("-") ? r : `+${r}`}`;
}
export const mixte = (q: Fr56, r: Fr56 = fr56(0)): Mixte => ({ q, r });
export const addM = (a: Mixte, b: Mixte): Mixte => ({ q: addF(a.q, b.q), r: addF(a.r, b.r) });
export const subM = (a: Mixte, b: Mixte): Mixte => ({ q: subF(a.q, b.q), r: subF(a.r, b.r) });
export const divM = (a: Mixte, k: Fr56): Mixte => ({ q: divF(a.q, k), r: divF(a.r, k) });

/* ------------------------------------------------------------------------------------------------
 * Nombres exacts avec racines carrées : somme de termes c·√n (n sans facteur carré, n = 1 : rationnel).
 * ---------------------------------------------------------------------------------------------- */

export type Rad = Map<number, Fr56>;

function sansCarre(n: number): [number, number] {
  let ext = 1;
  let int = n;
  for (let f = 2; f * f <= int; f++) {
    while (int % (f * f) === 0) {
      int /= f * f;
      ext *= f;
    }
  }
  return [ext, int];
}
function nettoyerRad(r: Rad): Rad {
  const s: Rad = new Map();
  for (const [n, c] of r) if (c.n !== 0) s.set(n, c);
  return s;
}
export const radQ = (q: Fr56): Rad => nettoyerRad(new Map([[1, q]]));
export const radN = (n: number, d = 1): Rad => radQ(fr56(n, d));
/** c·√n (n entier positif, simplifié). */
export function radRacine(n: number, c: Fr56 = fr56(1)): Rad {
  const [ext, int] = sansCarre(n);
  return nettoyerRad(new Map([[int, mulF(c, fr56(ext))]]));
}
export function addR(a: Rad, b: Rad): Rad {
  const s: Rad = new Map(a);
  for (const [n, c] of b) s.set(n, s.has(n) ? addF(s.get(n)!, c) : c);
  return nettoyerRad(s);
}
export const negR = (a: Rad): Rad => new Map([...a].map(([n, c]) => [n, negF(c)]));
export const subR = (a: Rad, b: Rad): Rad => addR(a, negR(b));
export function mulR(a: Rad, b: Rad): Rad {
  let s: Rad = new Map();
  for (const [n1, c1] of a)
    for (const [n2, c2] of b) {
      const [ext, int] = sansCarre(n1 * n2);
      s = addR(s, new Map([[int, mulF(mulF(c1, c2), fr56(ext))]]));
    }
  return nettoyerRad(s);
}
export const mulRQ = (a: Rad, q: Fr56): Rad => mulR(a, radQ(q));
/** Division par un nombre rationnel ou de la forme p + q√n (une seule racine) : on multiplie par la quantité conjuguée. */
export function divR(a: Rad, b: Rad): Rad {
  const termes = [...b];
  if (termes.length === 0) throw new Error("division par 0");
  const rac = termes.filter(([n]) => n !== 1);
  if (rac.length === 0) return mulRQ(a, divF(fr56(1), b.get(1)!));
  if (rac.length > 1) throw new Error("diviseur à plusieurs racines");
  const [n, q] = rac[0];
  const p = b.get(1) ?? fr56(0);
  const conj: Rad = nettoyerRad(new Map([[1, p], [n, negF(q)]]));
  const den = subF(mulF(p, p), mulF(mulF(q, q), fr56(n)));
  return mulRQ(mulR(a, conj), divF(fr56(1), den));
}
export function valR(a: Rad): number {
  let v = 0;
  for (const [n, c] of a) v += valF(c) * Math.sqrt(n);
  return v;
}
export const estRationnel = (a: Rad) => [...a.keys()].every((n) => n === 1);
export const estNul = (a: Rad) => a.size === 0;

/** KaTeX d'un nombre exact : dénominateur commun, « \dfrac{\sqrt{6}-\sqrt{2}}{4} », « 2+\sqrt{3} », « -\dfrac{2\sqrt{2}}{3} ». */
export function radL(a: Rad): string {
  const termes = [...a].sort(([n1], [n2]) => n1 - n2);
  if (termes.length === 0) return "0";
  const den = termes.reduce((d, [, c]) => (d * c.d) / pgcd(d, c.d), 1);
  let nums = termes.map(([n, c]) => [n, (c.n * den) / c.d] as [number, number]);
  let signe = "";
  if (den > 1 && nums.every(([, k]) => k < 0)) {
    signe = "-";
    nums = nums.map(([n, k]) => [n, -k]);
  }
  const terme = ([n, k]: [number, number], premier: boolean) => {
    const s = k < 0 ? "-" : premier ? "" : "+";
    const abs = Math.abs(k);
    if (n === 1) return `${s}${abs}`;
    return `${s}${abs === 1 ? "" : abs}\\sqrt{${n}}`;
  };
  const corps = nums.map((t, i) => terme(t, i === 0)).join("");
  if (den === 1) return `${signe}${corps}`;
  return `${signe}\\dfrac{${corps}}{${den}}`;
}
/** Écriture clavier d'un nombre exact (« (√6 − √2)/4 ») — pour les tests et les messages. */
export function radT(a: Rad): string {
  return radL(a)
    .replace(/\\dfrac\{(.*)\}\{(\d+)\}/, (_m, n: string, d: string) => (/[+-]/.test(n.slice(1)) ? `(${n})/${d}` : `${n}/${d}`))
    .replace(/\\sqrt\{(\d+)\}/g, "√$1")
    .replace(/-/g, " − ")
    .replace(/\+/g, " + ")
    .replace(/^ − /, "−")
    .replace(/\( − /, "(−")
    .trim();
}

/* ------------------------------------------------------------------------------------------------
 * Angles remarquables : sinus et cosinus exacts des multiples de π/6 et de π/4 (q en unités de π).
 * ---------------------------------------------------------------------------------------------- */

const RAC2_2 = radRacine(2, fr56(1, 2));
const RAC3_2 = radRacine(3, fr56(1, 2));

/** sin(qπ) exact, q multiple de 1/6 ou de 1/4. */
export function sinExactR(q: Fr56): Rad {
  const v = Math.sin(valF(q) * Math.PI);
  const a = Math.abs(v);
  const s = v < 0 ? -1 : 1;
  const base = a < 1e-12 ? radN(0) : Math.abs(a - 0.5) < 1e-12 ? radN(1, 2) : Math.abs(a - Math.SQRT2 / 2) < 1e-12 ? RAC2_2 : Math.abs(a - Math.sqrt(3) / 2) < 1e-12 ? RAC3_2 : Math.abs(a - 1) < 1e-12 ? radN(1) : null;
  if (base === null) throw new Error(`angle non remarquable : ${q.n}/${q.d}`);
  return s < 0 ? negR(base) : base;
}
export const cosExactR = (q: Fr56): Rad => sinExactR(addF(q, fr56(1, 2)));
export const tanExactR = (q: Fr56): Rad => divR(sinExactR(q), cosExactR(q));

/** Angle q·π dont le sinus vaut v (v ∈ {0, ±1/2, ±√2/2, ±√3/2, ±1}), dans [−π/2 ; π/2] : `null` si non remarquable. */
export function arcsinRemarquable(v: number): Fr56 | null {
  const t: [number, Fr56][] = [
    [0, fr56(0)],
    [0.5, fr56(1, 6)],
    [Math.SQRT2 / 2, fr56(1, 4)],
    [Math.sqrt(3) / 2, fr56(1, 3)],
    [1, fr56(1, 2)],
  ];
  for (const [x, q] of t) if (Math.abs(Math.abs(v) - x) < 1e-9) return v < 0 ? negF(q) : q;
  return null;
}
/** Angle dont la tangente vaut v (v ∈ {0, ±√3/3, ±1, ±√3}), dans ]−π/2 ; π/2[ : `null` si non remarquable. */
export function arctanRemarquable(v: number): Fr56 | null {
  const t: [number, Fr56][] = [
    [0, fr56(0)],
    [Math.sqrt(3) / 3, fr56(1, 6)],
    [1, fr56(1, 4)],
    [Math.sqrt(3), fr56(1, 3)],
  ];
  for (const [x, q] of t) if (Math.abs(Math.abs(v) - x) < 1e-9) return v < 0 ? negF(q) : q;
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Lecture d'une valeur exacte tapée.
 * ---------------------------------------------------------------------------------------------- */

/** La saisie est-elle une écriture DÉCIMALE (aucune racine, aucun π, aucune fraction) ? */
export function estEcritureDecimale(brut: string): boolean {
  const t = nettoyer56(brut);
  return /^[-+]?\d+[.,]\d+$/.test(t);
}

/** Statut d'une valeur exacte attendue : juste à 10⁻⁹ près (toute écriture équivalente : fraction, √, π). */
export function statutExact(brut: string, cible: number): "correct" | "not_equivalent" | "parse_error" {
  const x = lireNombre56(brut ?? "");
  if (x === null) return "parse_error";
  return Math.abs(x - cible) <= 1e-9 * Math.max(1, Math.abs(cible)) ? "correct" : "not_equivalent";
}
/** Décimal proche d'une valeur exacte (non décimale) : à refuser SANS tentative quand la valeur exacte est demandée. */
export function approcheeExact(brut: string, cible: number): boolean {
  if (!estEcritureDecimale(brut ?? "")) return false;
  const x = lireNombre56(brut);
  return x !== null && statutExact(brut, cible) !== "correct" && Math.abs(x - cible) < 0.02 * Math.max(1, Math.abs(cible));
}

/** Nombre décimal en KaTeX (virgule `{,}`), au plus `dec` décimales. */
export function decL(x: number, dec = 2): string {
  const a = Number(x.toFixed(dec));
  const s = Math.abs(a).toString().replace(".", "{,}");
  return `${a < 0 ? "-" : ""}${s}`;
}
