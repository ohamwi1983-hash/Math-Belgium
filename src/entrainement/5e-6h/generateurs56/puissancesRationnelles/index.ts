import { addF, fr56, mulF, valF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";
import { melanger, parmi } from "../communLimitesCalcul/outils";
import { radL, supT } from "../communDerivees56";

/**
 * `56gen102` — « Puissances à exposant rationnel et radicaux » (5e (6h), « Dérivées et applications », point 3
 * `fonction-derivee-usuelles` ; manuel : synthèse 6, explorations 8–9, exercices 6, 14, 15 série 1). Couche A : types et
 * générateur (`Math.random()` seul, pour `?code=`).
 *
 * Décision du professeur (07/12/2026) : a^(m⁄n) est défini pour a > 0 seulement (∛(−8) = −2 reste un radical) — TOUTES
 * les bases des puissances tirées ici sont positives ; les fonctions sont étudiées pour x > 0.
 * Variantes :
 * - `calculer` (ex. 14, expl. 9 : Marie, Arthur) : un nombre A (puissance à exposant rationnel, radical, produit de
 *   radicaux de même base, décimal à exposant négatif) ; écrans : A = k^r (l'exposant r), puis la valeur exacte de A ;
 * - `ecrire` (synth. 6) : un radical → une puissance de x (l'exposant), puis une puissance → un radical ;
 * - `deriver` (synth. 6, ex. 15 série 1) : f(x) = c·x^r (l'exposant r), puis f′(x) — l'erreur du manuel (facteur r
 *   oublié dans (¹¹√x⁷)′) est le piège attendu ;
 * - `vraiFaux` (ex. 6) : deux égalités, vraies ou fausses (verdict tiré à parts égales AVANT les nombres).
 */

export type VariantePuissances = "calculer" | "ecrire" | "deriver" | "vraiFaux";

export const CATALOGUE_VARIANTES: { id: VariantePuissances; label: string }[] = [
  { id: "calculer", label: "Calculer de tête : puissances à exposant rationnel et radicaux" },
  { id: "ecrire", label: "Radical ↔ puissance de x (x > 0)" },
  { id: "deriver", label: "Dériver c·ⁿ√(xᵐ) ou c ⁄ ⁿ√(xᵐ) en passant par xʳ" },
  { id: "vraiFaux", label: "Vrai ou faux : propriétés des puissances et des radicaux" },
];

/** Exposant rationnel en KaTeX, pour un exposant `^{…}` : « 3 », « \frac{7}{11} », « -\frac{1}{2} ». */
export function expL(r: Fr56): string {
  if (r.d === 1) return `${r.n}`;
  return `${r.n < 0 ? "-" : ""}\\frac{${Math.abs(r.n)}}{${r.d}}`;
}
/** Nombre rationnel en KaTeX (réponse) : « 5 », « \dfrac{1}{1\,024} ». */
export function nbFr(r: Fr56): string {
  const ent = (n: number) => (String(Math.abs(n)).length > 4 ? String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : String(Math.abs(n)));
  if (r.d === 1) return `${r.n < 0 ? "-" : ""}${ent(r.n)}`;
  return `${r.n < 0 ? "-" : ""}\\dfrac{${ent(r.n)}}{${ent(r.d)}}`;
}
/** k^r exact (r entier) en rationnel. */
export function puissanceEntiere(k: number, r: number): Fr56 {
  const p = Math.pow(k, Math.abs(r));
  return r >= 0 ? fr56(p) : fr56(1, p);
}

/** x^{r} écrit avec un radical (x > 0) : « \sqrt[3]{x^{2}} », « x\sqrt{x} », « \dfrac{1}{\sqrt[4]{x^{3}}} ». */
export function radicalDeX(r: Fr56, coef: Fr56 = fr56(1)): string {
  const c = valF(coef);
  if (r.d === 1) {
    const mon = r.n === 0 ? "" : r.n === 1 ? "x" : `x^{${r.n}}`;
    if (r.n >= 0) return coefDevant(coef, mon);
    const den = r.n === -1 ? "x" : `x^{${-r.n}}`;
    return `${c < 0 ? "-" : ""}\\dfrac{${Math.abs(coef.n)}}{${coef.d === 1 ? "" : coef.d}${den}}`;
  }
  const p = Math.abs(r.n);
  const rad = radL(r.d, p === 1 ? "x" : `x^{${p}}`);
  if (r.n > 0) return coefDevant(coef, rad);
  return `${c < 0 ? "-" : ""}\\dfrac{${Math.abs(coef.n)}}{${coef.d === 1 ? "" : `${coef.d}`}${rad}}`;
}
/** « 3x^{2} », « -x », « \dfrac{2}{3}\sqrt{x} » (coefficient devant une expression non vide). */
export function coefDevant(coef: Fr56, expr: string): string {
  if (expr === "") return nbFr(coef);
  if (coef.d === 1) return `${coef.n === 1 ? "" : coef.n === -1 ? "-" : coef.n}${expr}`;
  return `${coef.n < 0 ? "-" : ""}\\dfrac{${Math.abs(coef.n)}}{${coef.d}}${expr}`;
}
/** c·x^{r} en puissance : « 3x^{\frac{2}{3}} », « \dfrac{7}{11}x^{-\frac{4}{11}} ». */
export function puissanceDeX(r: Fr56, coef: Fr56 = fr56(1)): string {
  const mon = r.n === 0 ? "" : r.d === 1 && r.n === 1 ? "x" : `x^{${expL(r)}}`;
  return coefDevant(coef, mon);
}

/* ------------------------------------------------------------------------------------------------
 * Variante `calculer`
 * ---------------------------------------------------------------------------------------------- */

export type FormeCalcul = "puissance" | "inverse" | "radicalPuissance" | "decimal" | "produitRadicaux" | "quotientRadicaux" | "puissanceDePuissance";

export interface Calcul {
  forme: FormeCalcul;
  /** A en KaTeX. */
  AL: string;
  /** Base entière k : A = k^r. */
  k: number;
  r: number;
  valeur: Fr56;
  /** Lignes du corrigé : « A = … » (justification). */
  lignes: [string, string][];
  /** Exposant « naïf » d'une erreur classique (produit des exposants au lieu de la somme…), pour les messages. */
  rFaux: number[];
}

function tirerCalcul(): Calcul {
  const forme = parmi<FormeCalcul>(["puissance", "inverse", "radicalPuissance", "decimal", "produitRadicaux", "quotientRadicaux", "puissanceDePuissance"]);
  for (;;) {
    if (forme === "puissance" || forme === "inverse") {
      const k = parmi([2, 3, 4, 5, 10]);
      const n = parmi([2, 3, 4]);
      const a = Math.pow(k, n);
      if (a > 1000) continue;
      const m = parmi([1, 2, 3, -1, -2, 5]);
      if (Math.abs(m) === n || Math.pow(k, Math.abs(m)) > 1e5) continue;
      const mF = fr56(m, n);
      if (mF.d === 1) continue;
      const r = forme === "inverse" ? -m : m;
      const baseL = forme === "inverse" ? `\\left(\\dfrac{1}{${a}}\\right)` : `${a}`;
      const AL = `${baseL}^{${expL(mF)}}`;
      return {
        forme,
        AL,
        k,
        r,
        valeur: puissanceEntiere(k, r),
        lignes: [
          [forme === "inverse" ? `A=\\left(${k}^{-${n}}\\right)^{${expL(mF)}}` : `A=\\left(${k}^{${n}}\\right)^{${expL(mF)}}`, forme === "inverse" ? `${a} = ${k}${supT(n)}, et un inverse est une puissance d'exposant négatif` : `${a} = ${k}${supT(n)}`],
          [`A=${k}^{${forme === "inverse" ? `(-${n})` : n}\\cdot ${m < 0 ? `\\left(${expL(mF)}\\right)` : expL(mF)}}=${k}^{${r}}`, "puissance d'une puissance : on multiplie les exposants"],
        ],
        rFaux: [forme === "inverse" ? m : -m, n * m],
      };
    }
    if (forme === "radicalPuissance") {
      const k = parmi([2, 3, 5, 6, 7, 10]);
      const n = parmi([3, 4, 6]);
      const q = parmi([1, 2, 3]);
      const p = parmi([2, 3, 4, 6, 8]);
      if ((q * p) % n !== 0 || q >= n || p === n) continue;
      const a = Math.pow(k, q);
      if (a > 400) continue;
      const r = (q * p) / n;
      if (Math.pow(k, r) > 1e5) continue;
      return {
        forme,
        AL: `\\left(${radL(n, `${a}`)}\\right)^{${p}}`,
        k,
        r,
        valeur: puissanceEntiere(k, r),
        lignes: [
          [`A=\\left(${a}^{\\frac{1}{${n}}}\\right)^{${p}}=${a}^{${expL(fr56(p, n))}}`, "une racine n-ième est une puissance d'exposant 1 ⁄ n ; on multiplie les exposants"],
          [`A=\\left(${k}^{${q}}\\right)^{${expL(fr56(p, n))}}=${k}^{${r}}`, `${a} = ${k}${q === 1 ? "" : supT(q)}`],
        ],
        rFaux: [p + q - n, q * n * p],
      };
    }
    if (forme === "decimal") {
      const k = parmi([2, 4, 5, 10]);
      const n = parmi([2, 3, 4]);
      const den = Math.pow(k, n);
      if (den > 1000 || String(1 / den).length > 6) continue;
      const m = parmi([1, 2, 3]);
      if (m === n) continue;
      const decStr = (1 / den).toString().replace(".", "{,}");
      const mF = fr56(-m, n);
      return {
        forme,
        AL: `${decStr}^{${expL(mF)}}`,
        k,
        r: m,
        valeur: puissanceEntiere(k, m),
        lignes: [
          [`A=\\left(\\dfrac{1}{${den}}\\right)^{${expL(mF)}}=\\left(${k}^{-${n}}\\right)^{${expL(mF)}}`, `${decStr.replace("{,}", ",")} = 1 ⁄ ${den} = ${k}${supT(-n)}`],
          [`A=${k}^{(-${n})\\cdot\\left(${expL(mF)}\\right)}=${k}^{${m}}`, "on multiplie les exposants : (−)·(−) = +"],
        ],
        rFaux: [-m],
      };
    }
    if (forme === "produitRadicaux" || forme === "quotientRadicaux") {
      const b = parmi([2, 3, 5, 7]);
      const n1 = parmi([2, 3, 4]);
      const n2 = parmi([3, 4, 6, 8]);
      if (n1 === n2) continue;
      const p1 = parmi([1, 2, 3, 4, 5, 7]);
      const p2 = parmi([1, 2, 3, 5]);
      const e1 = fr56(p1, n1);
      const e2 = fr56(p2, n2);
      if (e1.d === 1 || e2.d === 1) continue;
      const tot = forme === "produitRadicaux" ? addF(e1, e2) : addF(e1, fr56(-e2.n, e2.d));
      if (tot.d !== 1 || tot.n < 1 || tot.n > 3) continue;
      const r = tot.n;
      if (Math.pow(b, r) > 400) continue;
      const rad1 = radL(n1, p1 === 1 ? `${b}` : `${b}^{${p1}}`);
      const rad2 = radL(n2, p2 === 1 ? `${b}` : `${b}^{${p2}}`);
      const op = forme === "produitRadicaux" ? "+" : "-";
      return {
        forme,
        AL: forme === "produitRadicaux" ? `${rad1}\\cdot ${rad2}` : `\\dfrac{${rad1}}{${rad2}}`,
        k: b,
        r,
        valeur: puissanceEntiere(b, r),
        lignes: [
          [forme === "produitRadicaux" ? `A=${b}^{${expL(e1)}}\\cdot ${b}^{${expL(e2)}}` : `A=\\dfrac{${b}^{${expL(e1)}}}{${b}^{${expL(e2)}}}`, "une racine ⁿ√(aᵐ) s'écrit a exposant m ⁄ n"],
          [`A=${b}^{${expL(e1)}${op}${expL(e2)}}=${b}^{${r}}`, forme === "produitRadicaux" ? "même base : on additionne les exposants" : "même base : on soustrait les exposants"],
        ],
        rFaux: [valF(mulF(e1, e2)), valF(e1) * valF(e2)].filter((x) => Number.isFinite(x)),
      };
    }
    // puissanceDePuissance : (a^(1/p))^q, a = k^s.
    const k = parmi([2, 3, 5, 7]);
    const p = parmi([2, 3, 4, 6]);
    const s = parmi([1, 2, 3, 4]);
    const q = parmi([2, 3, 4, 6]);
    if ((s * q) % p !== 0 || p === q || s >= p * 2) continue;
    const a = Math.pow(k, s);
    if (a > 400) continue;
    const r = (s * q) / p;
    if (r === 0 || Math.pow(k, r) > 1e4) continue;
    return {
      forme,
      AL: `\\left(${a}^{\\frac{1}{${p}}}\\right)^{${q}}`,
      k,
      r,
      valeur: puissanceEntiere(k, r),
      lignes: [
        [`A=${a}^{${expL(fr56(q, p))}}`, "puissance d'une puissance : on multiplie les exposants"],
        [`A=\\left(${k}^{${s}}\\right)^{${expL(fr56(q, p))}}=${k}^{${r}}`, `${a} = ${k}${s === 1 ? "" : supT(s)}`],
      ],
      rFaux: [valF(addF(fr56(1, p), fr56(q))) * s],
    };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Variante `ecrire`
 * ---------------------------------------------------------------------------------------------- */

export type FormeEcrire = "radical" | "inverse" | "produit" | "radicalDeRadical" | "quotient";

export interface Ecrire {
  forme: FormeEcrire;
  /** f(x) écrit avec un radical, et son exposant. */
  fL: string;
  r: Fr56;
  /** Lignes du corrigé (f → x^r). */
  lignes: [string, string][];
  /** g(x) = x^{s} à écrire avec un radical. */
  s: Fr56;
  /** Exposants « faux » d'erreurs classiques pour f (n ⁄ m inversé…). */
  rFaux: number[];
}

function tirerEcrire(): Ecrire {
  const forme = parmi<FormeEcrire>(["radical", "inverse", "produit", "radicalDeRadical", "quotient"]);
  let res: Omit<Ecrire, "s"> | null = null;
  while (!res) {
    const n = parmi([3, 4, 5, 6, 7]);
    const m = parmi([1, 2, 3, 4, 5, 7]);
    const e = fr56(m, n);
    if (e.d === 1 || m === n) continue;
    const xm = m === 1 ? "x" : `x^{${m}}`;
    if (forme === "radical") res = { forme, fL: radL(n, xm), r: e, lignes: [[`f(x)=${radL(n, xm)}=x^{${expL(e)}}`, "une racine ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"]], rFaux: [n / m, m * n] };
    else if (forme === "inverse") res = { forme, fL: `\\dfrac{1}{${radL(n, xm)}}`, r: fr56(-m, n), lignes: [[`f(x)=\\dfrac{1}{x^{${expL(e)}}}`, "une racine ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"], [`f(x)=x^{${expL(fr56(-m, n))}}`, "un inverse est une puissance d'exposant opposé"]], rFaux: [m / n, -n / m] };
    else if (forme === "produit") {
      const a = parmi([1, 2, 3]);
      const t = addF(fr56(a), e);
      res = { forme, fL: `${a === 1 ? "x" : `x^{${a}}`}${radL(n, xm)}`, r: t, lignes: [[`f(x)=x^{${a}}\\cdot x^{${expL(e)}}`, "une racine ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"], [`f(x)=x^{${a}+${expL(e)}}=x^{${expL(t)}}`, "même base : on additionne les exposants"]], rFaux: [a * valF(e), valF(e)] };
    } else if (forme === "radicalDeRadical") {
      const p = parmi([2, 3]);
      const t = fr56(m, n * p);
      if (t.d === 1) continue;
      res = { forme, fL: radL(p, radL(n, xm)), r: t, lignes: [[`f(x)=\\left(x^{${expL(e)}}\\right)^{\\frac{1}{${p}}}`, "une racine ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"], [`f(x)=x^{${expL(e)}\\cdot\\frac{1}{${p}}}=x^{${expL(t)}}`, "on multiplie les exposants"]], rFaux: [valF(e) + 1 / p, valF(e) / 2 === valF(t) ? -1 : valF(e) / 2] };
    } else {
      const a = parmi([1, 2]);
      const t = addF(e, fr56(-a));
      if (t.n === 0) continue;
      res = { forme, fL: `\\dfrac{${radL(n, xm)}}{${a === 1 ? "x" : `x^{${a}}`}}`, r: t, lignes: [[`f(x)=\\dfrac{x^{${expL(e)}}}{x^{${a}}}`, "une racine ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"], [`f(x)=x^{${expL(e)}-${a}}=x^{${expL(t)}}`, "même base : on soustrait les exposants"]], rFaux: [valF(e) / a, valF(e) + a] };
    }
  }
  let s: Fr56;
  for (;;) {
    const q = parmi([3, 4, 5, 7]);
    const p = parmi([1, 2, 3, 4, 5, 6, 8, 9, -1, -2, -3]);
    s = fr56(p, q);
    if (s.d !== 1 && Math.abs(valF(s) - valF(res.r)) > 1e-9) break;
  }
  return { ...res, s };
}

/* ------------------------------------------------------------------------------------------------
 * Variante `deriver`
 * ---------------------------------------------------------------------------------------------- */

export type FormeDeriver = "radical" | "inverse" | "produit";

export interface Deriver {
  forme: FormeDeriver;
  c: number;
  /** n, m de ⁿ√(xᵐ). */
  n: number;
  m: number;
  /** Puissance de x en facteur (forme `produit`). */
  a: number;
  fL: string;
  r: Fr56;
  /** Coefficient de f : f(x) = c·x^r. */
  coef: Fr56;
  /** f′(x) = coef·r·x^(r − 1). */
  coefD: Fr56;
  rD: Fr56;
}

function tirerDeriver(): Deriver {
  const forme = parmi<FormeDeriver>(["radical", "radical", "inverse", "produit"]);
  for (;;) {
    const n = parmi([3, 4, 5, 7, 11]);
    const m = parmi([1, 2, 3, 4, 5, 7]);
    const e = fr56(m, n);
    if (e.d === 1 || m === n) continue;
    const c = parmi([1, 2, 3, 5, -1, -2, 4, 6]);
    const a = forme === "produit" ? parmi([1, 2]) : 0;
    const r = forme === "inverse" ? fr56(-m, n) : addF(fr56(a), e);
    const xm = m === 1 ? "x" : `x^{${m}}`;
    const rad = radL(n, xm);
    const fL = forme === "inverse" ? `\\dfrac{${c}}{${rad}}`.replace("\\dfrac{-", "-\\dfrac{") : forme === "produit" ? `${c === 1 ? "" : c === -1 ? "-" : c}${a === 1 ? "x" : `x^{${a}}`}${rad}` : `${c === 1 ? "" : c === -1 ? "-" : c}${rad}`;
    const coef = fr56(c);
    const coefD = mulF(coef, r);
    const rD = addF(r, fr56(-1));
    if (rD.n === 0) continue;
    return { forme, c, n, m, a, fL, r, coef, coefD, rD };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Variante `vraiFaux`
 * ---------------------------------------------------------------------------------------------- */

export type ThemeVF = "radical" | "produit" | "puissance" | "valeurAbsolue" | "mixte" | "inverse";

export interface Affirmation {
  theme: ThemeVF;
  vrai: boolean;
  /** L'égalité (KaTeX) et sa condition (« pour tout réel a > 0 »). */
  egaliteL: string;
  pourTout: "positif" | "reel";
  /** Justification (KaTeX + texte), pour le corrigé et l'explication. */
  justifL: string;
  justifT: string;
}

function tirerAffirmation(theme: ThemeVF, vrai: boolean): Affirmation {
  for (;;) {
    if (theme === "radical") {
      const n = parmi([3, 4, 5, 7]);
      const m = parmi([2, 3, 4, 5]);
      if (m === n || fr56(m, n).d === 1) continue;
      const bon = `a^{${expL(fr56(m, n))}}`;
      const faux = `a^{${expL(fr56(n, m))}}`;
      return { theme, vrai, egaliteL: `${radL(n, `a^{${m}}`)}=${vrai ? bon : faux}`, pourTout: "positif", justifL: `${radL(n, `a^{${m}}`)}=${bon}`, justifT: "Par définition, ⁿ√(aᵐ) est a exposant m ⁄ n : le numérateur de l'exposant est la puissance, le dénominateur l'indice de la racine." };
    }
    if (theme === "produit" || theme === "puissance") {
      const e1 = fr56(parmi([1, 2, 3, 5]), parmi([2, 3, 4, 5]));
      const e2 = fr56(parmi([1, 2, 3]), parmi([2, 3, 4, 5]));
      if (e1.d === 1 || e2.d === 1) continue;
      const somme = addF(e1, e2);
      const produit = mulF(e1, e2);
      if (valF(somme) === valF(produit)) continue;
      const gauche = theme === "produit" ? `a^{${expL(e1)}}\\cdot a^{${expL(e2)}}` : `\\left(a^{${expL(e1)}}\\right)^{${expL(e2)}}`;
      const bon = theme === "produit" ? somme : produit;
      const faux = theme === "produit" ? produit : somme;
      return {
        theme,
        vrai,
        egaliteL: `${gauche}=a^{${expL(vrai ? bon : faux)}}`,
        pourTout: "positif",
        justifL: `${gauche}=a^{${expL(e1)}${theme === "produit" ? "+" : "\\cdot "}${expL(e2)}}=a^{${expL(bon)}}`,
        justifT: theme === "produit" ? "Produit de puissances de même base : on additionne les exposants." : "Puissance d'une puissance : on multiplie les exposants.",
      };
    }
    if (theme === "valeurAbsolue") {
      // Vrai : ⁴√(a⁴) = |a| (indice pair) ou ∛(a³) = a (indice impair) ; faux : ⁴√(a⁴) = a.
      const pair = parmi([2, 4, 6]);
      if (vrai) {
        const impair = Math.random() < 0.5;
        const n = impair ? parmi([3, 5]) : pair;
        return {
          theme,
          vrai,
          egaliteL: `${radL(n, `a^{${n}}`)}=${impair ? "a" : "|a|"}`,
          pourTout: "reel",
          justifL: impair ? `${radL(n, `(-2)^{${n}}`)}=${radL(n, `-${Math.pow(2, n)}`)}=-2` : `${radL(n, `(-2)^{${n}}`)}=${radL(n, `${Math.pow(2, n)}`)}=2=|-2|`,
          justifT: impair ? "Avec un indice impair, la racine garde le signe : elle « défait » la puissance pour tout réel a." : "Avec un indice pair, la racine est toujours positive : pour a négatif, on obtient −a, c'est-à-dire |a|.",
        };
      }
      return { theme, vrai, egaliteL: `${radL(pair, `a^{${pair}}`)}=a`, pourTout: "reel", justifL: `${radL(pair, `(-2)^{${pair}}`)}=${radL(pair, `${Math.pow(2, pair)}`)}=2\\neq -2`, justifT: "Contre-exemple a = −2 : une racine d'indice pair est positive. L'égalité juste est ⁿ√(aⁿ) = |a|." };
    }
    if (theme === "mixte") {
      const q = parmi([2, 3, 4, 5]);
      const p = parmi([1, 2, 3]);
      if (p >= q) continue;
      const e = fr56(q + p, q);
      if (e.d === 1) continue;
      const bon = `a${radL(q, p === 1 ? "a" : `a^{${p}}`)}`;
      const faux = radL(q + p, `a^{${q}}`);
      return { theme, vrai, egaliteL: `a^{${expL(e)}}=${vrai ? bon : faux}`, pourTout: "positif", justifL: `a^{${expL(e)}}=a^{1+${expL(fr56(p, q))}}=a\\cdot ${radL(q, p === 1 ? "a" : `a^{${p}}`)}`, justifT: "On sépare l'exposant : 1 + p ⁄ q, puis aᵖ⁄ᵠ = ᵠ√(aᵖ)." };
    }
    // inverse
    const q = parmi([2, 3, 4, 5]);
    const p = parmi([1, 2, 3]);
    if (fr56(p, q).d === 1) continue;
    const rad = radL(q, p === 1 ? "a" : `a^{${p}}`);
    return {
      theme: "inverse",
      vrai,
      egaliteL: `a^{${expL(fr56(-p, q))}}=${vrai ? `\\dfrac{1}{${rad}}` : `-${rad}`}`,
      pourTout: "positif",
      justifL: `a^{${expL(fr56(-p, q))}}=\\dfrac{1}{a^{${expL(fr56(p, q))}}}=\\dfrac{1}{${rad}}`,
      justifT: "Un exposant négatif donne un inverse, jamais un nombre négatif : a > 0, donc cette puissance est positive.",
    };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Exercice
 * ---------------------------------------------------------------------------------------------- */

export interface ExercicePuissances {
  variante: VariantePuissances;
  calcul?: Calcul;
  ecrire?: Ecrire;
  deriver?: Deriver;
  affirmations?: [Affirmation, Affirmation];
}

function construire(v: VariantePuissances): ExercicePuissances {
  if (v === "calculer") return { variante: v, calcul: tirerCalcul() };
  if (v === "ecrire") return { variante: v, ecrire: tirerEcrire() };
  if (v === "deriver") return { variante: v, deriver: tirerDeriver() };
  // Deux thèmes différents ; chaque verdict tiré à parts égales AVANT les nombres.
  const themes = melanger<ThemeVF>(["radical", "produit", "puissance", "valeurAbsolue", "mixte", "inverse"]);
  const v1 = Math.random() < 0.5;
  const v2 = Math.random() < 0.5;
  return { variante: v, affirmations: [tirerAffirmation(themes[0], v1), tirerAffirmation(themes[1], v2)] };
}

export function construireAvecVarianteId(id: string): ExercicePuissances {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "calculer") as VariantePuissances);
}

export function genererExercicePuissances(): ExercicePuissances {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeurs numériques (contrôles indépendants). */
export const valeurA = (c: Calcul) => valF(c.valeur);
