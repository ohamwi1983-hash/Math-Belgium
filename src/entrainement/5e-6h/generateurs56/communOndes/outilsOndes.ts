import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { pgcd } from "../../../5e-4h/ui5e/nombresTrigo";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { avecNotationE } from "../nombres56";

/**
 * Outils communs aux générateurs 56gen47–56gen50 (5e (6h), « Fonctions trigonométriques », chantier E2) :
 * tirages (`Math.random()` seul, pour `?code=`), multiples rationnels de π (angles et pulsations écrits en
 * KaTeX, phase ramenée dans ]−π ; π]), lecture d'une saisie numérique avec son unité finale (Hz, ms, s, m,
 * V, A, Pa, rad/s…), valeurs exactes de sin aux angles remarquables. Une seule source pour l'écran, les
 * aides, le corrigé et le papier. Aucune frappe n'est jamais bloquée : ces fonctions LISENT la saisie.
 */

export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
export function entre(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}
export const pileOuFace = () => Math.random() < 0.5;

/* ------------------------------------------------------------------------------------------------
 * Multiples rationnels de π : r = n/d (d > 0, réduit) représente l'angle (n/d)·π.
 * ---------------------------------------------------------------------------------------------- */

export interface Rat {
  n: number;
  d: number;
}

export function rat(n: number, d = 1): Rat {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = pgcd(n, d);
  return { n: n / g, d: d / g };
}
export const plus = (a: Rat, b: Rat) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const moins = (a: Rat, b: Rat) => plus(a, { n: -b.n, d: b.d });
export const fois = (a: Rat, b: Rat) => rat(a.n * b.n, a.d * b.d);
export const valeurRat = (r: Rat) => r.n / r.d;
export const memeRat = (a: Rat, b: Rat) => a.n * b.d === b.n * a.d;

/** Angle (en tours de π) ramené dans ]−1 ; 1], c.-à-d. la phase dans ]−π ; π]. */
export function reduirePhase(r: Rat): Rat {
  let x = rat(r.n, r.d);
  while (valeurRat(x) > 1) x = rat(x.n - 2 * x.d, x.d);
  while (valeurRat(x) <= -1) x = rat(x.n + 2 * x.d, x.d);
  return x;
}

/** (n/d)·π en KaTeX : « 0 », « \pi », « -\dfrac{\pi}{3} », « \dfrac{5\pi}{6} », « 2\pi ». */
export function piL(r: Rat): string {
  if (r.n === 0) return "0";
  const s = r.n < 0 ? "-" : "";
  const a = Math.abs(r.n);
  const num = a === 1 ? "\\pi" : `${a}\\pi`;
  return r.d === 1 ? `${s}${num}` : `${s}\\dfrac{${num}}{${r.d}}`;
}

/** Terme « + φ » / « − φ » d'un argument (« +\dfrac{\pi}{3} », rien si φ = 0). */
export function termePiL(r: Rat): string {
  if (r.n === 0) return "";
  return r.n < 0 ? `-${piL(rat(-r.n, r.d))}` : `+${piL(r)}`;
}

/** Nombre rationnel en KaTeX (« \dfrac{1}{2} », « -3 »). */
export function ratL(r: Rat): string {
  if (r.d === 1) return `${r.n}`;
  return `${r.n < 0 ? "-" : ""}\\dfrac{${Math.abs(r.n)}}{${r.d}}`;
}

/** Pulsation ω = (n/d)·(π si `pi`) ; toujours positive. */
export interface Pulsation {
  n: number;
  d: number;
  pi: boolean;
}
export const valeurPulsation = (w: Pulsation) => (w.n / w.d) * (w.pi ? Math.PI : 1);

/** ω en KaTeX (« 2 », « \dfrac{1}{2} », « \dfrac{\pi}{40} », « 100\pi »). */
export function pulsationL(w: Pulsation): string {
  return w.pi ? piL(rat(w.n, w.d)) : ratL(rat(w.n, w.d));
}

/** Produit ω·v en KaTeX, la variable dans la fraction quand ω en est une : « 2x », « \dfrac{x}{2} »,
 * « \dfrac{\pi t}{40} », « \dfrac{3x}{2} », « 100\pi t », « x ». */
export function produitL(w: Pulsation, v: string): string {
  const facteurPi = w.pi ? "\\pi " : "";
  const n = w.n === 1 ? "" : `${w.n}`;
  if (w.d === 1) return w.pi ? `${n}\\pi ${v}` : `${n}${v}`;
  return `\\dfrac{${n}${facteurPi}${v}}{${w.d}}`;
}

/* ------------------------------------------------------------------------------------------------
 * Valeurs exactes de sin aux angles multiples de π/6 et π/4.
 * ---------------------------------------------------------------------------------------------- */

/** sin((n/d)π) = signe · c · √r / 2 (r ∈ {1, 2, 3}), c ∈ {0, 1, 2}. */
export interface SinExact {
  signe: 1 | -1;
  /** Numérateur entier devant √r (0, 1 ou 2), sur 2. */
  c: number;
  r: 1 | 2 | 3;
}

export function sinExact(phi: Rat): SinExact {
  const x = reduirePhase(phi);
  // Angle en degrés, entier.
  const deg = Math.round((x.n / x.d) * 180);
  const a = ((deg % 360) + 360) % 360;
  const table: Record<number, [number, 1 | 2 | 3]> = { 0: [0, 1], 30: [1, 1], 45: [1, 2], 60: [1, 3], 90: [2, 1], 120: [1, 3], 135: [1, 2], 150: [1, 1], 180: [0, 1] };
  const base = a <= 180 ? a : a - 180;
  const entree = table[base];
  if (!entree) throw new Error(`sin non remarquable : ${deg}°`);
  return { signe: a <= 180 ? 1 : -1, c: entree[0], r: entree[1] };
}
export const valeurSinExact = (s: SinExact) => (s.signe * s.c * Math.sqrt(s.r)) / 2;

/** sin exact en KaTeX (« \dfrac{\sqrt{3}}{2} », « -\dfrac{1}{2} », « 1 », « 0 »). */
export function sinExactL(s: SinExact): string {
  if (s.c === 0) return "0";
  const sg = s.signe < 0 ? "-" : "";
  if (s.c === 2) return `${sg}1`;
  return s.r === 1 ? `${sg}\\dfrac{1}{2}` : `${sg}\\dfrac{\\sqrt{${s.r}}}{2}`;
}

/** b + A·s en KaTeX, réduit (« 1+\dfrac{3\sqrt{3}}{2} », « \dfrac{7}{2} », « 4-\sqrt{2} »). */
export function bPlusASL(b: number, A: number, s: SinExact): string {
  const coefNum = A * s.signe * s.c; // b + coefNum·√r / 2
  if (coefNum === 0) return `${b}`;
  if (s.r === 1) {
    const q = rat(2 * b + coefNum, 2);
    return ratL(q);
  }
  const abs = Math.abs(coefNum);
  const terme = abs % 2 === 0 ? `${abs / 2 === 1 ? "" : abs / 2}\\sqrt{${s.r}}` : `\\dfrac{${abs === 1 ? "" : abs}\\sqrt{${s.r}}}{2}`;
  if (b === 0) return coefNum < 0 ? `-${terme}` : terme;
  return `${b}${coefNum < 0 ? "-" : "+"}${terme}`;
}

/* ------------------------------------------------------------------------------------------------
 * Lecture d'une saisie numérique avec unité finale.
 * ---------------------------------------------------------------------------------------------- */

/** Unités reconnues en fin de saisie (la plus longue d'abord). */
const UNITES = ["rad/s", "rad", "mhz", "khz", "hz", "ms", "mv", "ma", "pa", "min", "km", "cm", "mm", "m", "s", "v", "a", "h"];

export interface Lecture {
  valeur: number | null;
  /** Unité tapée en fin de saisie (minuscules), `null` si aucune. */
  unite: string | null;
}

/** Lit « 0,0025 s », « 2,5 ms », « 440 Hz », « 2,5e-3 », « 500π », « 3/4 », « T = 0,02 ». */
export function lireAvecUnite(brut: string): Lecture {
  let s = (brut ?? "").trim();
  // Préfixe « T = », « f ≈ », « λ = »… : on garde ce qui suit le dernier signe.
  const m = /^.*[=≈]\s*/s.exec(s);
  if (m) s = s.slice(m[0].length);
  let unite: string | null = null;
  const bas = s.toLowerCase();
  for (const u of UNITES) {
    const re = new RegExp(`(?<![a-zà-ÿ])${u.replace("/", "\\/")}\\s*$`);
    // Pas de « s » ni « m » pris dans « pi » / « π » : l'unité suit un chiffre, π, une parenthèse ou une espace.
    if (re.test(bas) && /[0-9π)\s.,]\s*[a-z/]+\s*$/i.test(s)) {
      unite = u;
      s = s.slice(0, bas.search(re)).trim();
      break;
    }
  }
  if (s === "") return { valeur: null, unite };
  const v = lireValeur(avecNotationE(s));
  return { valeur: v === null || !Number.isFinite(v) ? null : v, unite };
}

/** Valeur seule (unité ignorée). */
export function lireNombreOndes(brut: string): number | null {
  return lireAvecUnite(brut).valeur;
}

/** Statut d'un champ numérique : juste à `tol` près (absolue). */
export function statutNombre(brut: string, cible: number, tol: number): StatutVerification {
  const v = lireNombreOndes(brut);
  if (v === null) return "parse_error";
  return Math.abs(v - cible) <= tol + 1e-12 ? "correct" : "not_equivalent";
}

/** Statut à tolérance RELATIVE (0,006 = trois chiffres significatifs environ). */
export function statutRelatif(brut: string, cible: number, rel: number): StatutVerification {
  return statutNombre(brut, cible, Math.abs(cible) * rel);
}

export function proche(brut: string, cible: number, tol: number): boolean {
  const v = lireNombreOndes(brut);
  return v !== null && Math.abs(v - cible) <= tol + 1e-12;
}

/** La saisie contient-elle une écriture décimale (virgule ou point) ? */
export const ecritureDecimale = (brut: string) => /\d[.,]\d/.test(brut ?? "");

/** Nombre en KaTeX, espace fine des milliers dès 10 000 (« 12\,500 »), virgule décimale. */
export function nombreL(x: number, dec = 4): string {
  const r = Math.round(x * 10 ** dec) / 10 ** dec;
  const neg = r < 0;
  const [ent, frac] = Math.abs(r).toString().split(".");
  const entier = ent.length > 4 ? ent.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : ent;
  return `${neg ? "-" : ""}${entier}${frac ? `{,}${frac}` : ""}`;
}

/** Nombre en texte brut (virgule, « − »). */
export function nombreT(x: number, dec = 4): string {
  return nombreL(x, dec).replace("{,}", ",").replace(/\\,/g, " ").replace("-", "−");
}

/** « = 0{,}25 » si exact à `dec` décimales, sinon « \approx 0{,}2727 ». */
export function egalOuEnviron(x: number, dec: number): string {
  const f = 10 ** dec;
  return Math.abs(x * f - Math.round(x * f)) < 1e-6 ? `=${nombreL(x, dec)}` : `\\approx ${nombreL(x, dec)}`;
}
