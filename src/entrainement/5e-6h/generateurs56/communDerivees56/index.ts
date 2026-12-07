import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { lireNombre56 } from "../../commun56/lecture56";

/**
 * Outils communs des nouveaux générateurs 56gen102–56gen105 (5e (6h), « Dérivées et applications », chantier E1,
 * 07/12/2026) : renvois au cours (« (cours, point n) », numérotation du chapitre 6h), nombres duaux (valeur ET dérivée
 * exactes d'une fonction écrite une seule fois : la cible de chaque écran « f′(x) = » n'est jamais une seconde formule
 * tapée à la main), lecture des saisies d'une expression en x (ou en u) avec sin, cos, tan en RADIANS.
 *
 * `evaluerExpressionGenerale` (évaluateur du 5e, partagé) lit sin / cos / tan en DEGRÉS (convention de la 4e) : la
 * saisie est réécrite AVANT (`preparerSaisie`) — l'argument de chaque appel trigonométrique est multiplié par 180 ⁄ π —,
 * l'évaluateur partagé n'est pas touché. Écritures acceptées en plus : « sin^2(x) », « sin²(x) » (= (sin x)²),
 * « sin x », « sin 2x », « sinx » (argument d'un seul monôme), « ∛ », « ∜ », « ⁵√ » (indice en exposant), exposants
 * en chiffres supérieurs (« x⁷ », « x⁻¹ »).
 */

/** « (cours, point 3) » — jamais de numéro de chapitre. */
export const coursPoint = (n: number) => `(cours, point ${n})`;

/* ------------------------------------------------------------------------------------------------
 * Nombres duaux : f(x + ε) = f(x) + f′(x)·ε
 * ---------------------------------------------------------------------------------------------- */

export interface Dual {
  v: number;
  d: number;
}
export const cst = (v: number): Dual => ({ v, d: 0 });
export const varX = (x: number): Dual => ({ v: x, d: 1 });
export const add = (...t: Dual[]): Dual => t.reduce((a, b) => ({ v: a.v + b.v, d: a.d + b.d }), cst(0));
export const sub = (a: Dual, b: Dual): Dual => ({ v: a.v - b.v, d: a.d - b.d });
export const neg = (a: Dual): Dual => ({ v: -a.v, d: -a.d });
export const mul = (...t: Dual[]): Dual => t.reduce((a, b) => ({ v: a.v * b.v, d: a.d * b.v + a.v * b.d }), cst(1));
export const div = (a: Dual, b: Dual): Dual => ({ v: a.v / b.v, d: (a.d * b.v - a.v * b.d) / (b.v * b.v) });
export const kmul = (k: number, a: Dual): Dual => ({ v: k * a.v, d: k * a.d });

/** Puissance réelle à signe préservé (exposant p ⁄ q, q impair : base négative permise, comme ∛). */
export function puissanceSignee(x: number, p: number, q = 1): number {
  const r = p / q;
  if (x >= 0 || Number.isInteger(r)) return Math.pow(x, r);
  if (q % 2 === 0) return NaN;
  const m = Math.pow(-x, r);
  return p % 2 === 0 ? m : -m;
}
/** u^(p/q) : dérivée (p ⁄ q)·u^(p/q − 1)·u′. */
export function powQ(a: Dual, p: number, q = 1): Dual {
  const v = puissanceSignee(a.v, p, q);
  const dv = (p / q) * puissanceSignee(a.v, p - q, q);
  return { v, d: a.d === 0 ? 0 : dv * a.d };
}
export const sqrtD = (a: Dual) => powQ(a, 1, 2);
export const cbrtD = (a: Dual) => powQ(a, 1, 3);
export const sinD = (a: Dual): Dual => ({ v: Math.sin(a.v), d: Math.cos(a.v) * a.d });
export const cosD = (a: Dual): Dual => ({ v: Math.cos(a.v), d: -Math.sin(a.v) * a.d });
export const tanD = (a: Dual): Dual => ({ v: Math.tan(a.v), d: a.d / (Math.cos(a.v) * Math.cos(a.v)) });
export const absD = (a: Dual): Dual => ({ v: Math.abs(a.v), d: Math.sign(a.v) * a.d });
/** Polynôme (du plus haut degré au terme constant). */
export function polyD(c: number[], x: Dual): Dual {
  return c.reduce((acc, k) => add(mul(acc, x), cst(k)), cst(0));
}

export type FonctionD = (x: Dual) => Dual;
export const valeur = (f: FonctionD, x: number) => f(varX(x)).v;
export const derivee = (f: FonctionD, x: number) => f(varX(x)).d;
/** Dérivée seconde par différence centrée de la dérivée exacte (contrôles et cible de f″ seulement). */
export function deriveeSeconde(f: FonctionD, x: number): number {
  const h = 1e-5 * Math.max(1, Math.abs(x));
  return (derivee(f, x + h) - derivee(f, x - h)) / (2 * h);
}

/* ------------------------------------------------------------------------------------------------
 * Lecture d'une expression tapée
 * ---------------------------------------------------------------------------------------------- */

const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
const SUP_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g;
const DEG = (180 / Math.PI).toString();

/** Indice de position de la parenthèse fermante qui répond à celle de `i` (−1 si absente). */
function fermante(s: string, i: number): number {
  let p = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "(") p++;
    else if (s[j] === ")") {
      p--;
      if (p === 0) return j;
    }
  }
  return -1;
}

/** Opérande « simple » qui suit une racine sans parenthèse : nombre, lettre, π. */
const OPERANDE = /^\s*(\d+(?:[.,]\d+)?|[a-zA-Zπ])/;

/**
 * Réécrit une saisie pour `evaluerExpressionGenerale` : trigonométrie en radians, racines n-ièmes, exposants en
 * chiffres supérieurs. Ne lève jamais : une saisie incohérente reste incohérente (l'évaluateur la refusera).
 */
export function preparerSaisie(brut: string): string {
  let s = normaliserSigneMoins(brut ?? "").replace(/[×·]/g, "*").replace(/\s+/g, " ").trim();
  // Racines n-ièmes : « ⁵√ » (indice en exposant), « ∛ », « ∜ ».
  s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*√/g, (_, d: string) => `§rac${d.split("").map((c) => SUP[c]).join("")}`);
  s = s.replace(/∛/g, "§rac3").replace(/∜/g, "§rac4").replace(/√/g, "§rac2");
  for (;;) {
    const i = s.indexOf("§rac");
    if (i < 0) break;
    const m = /^§rac(\d+)/.exec(s.slice(i))!;
    const n = m[1];
    const nom = n === "2" ? "sqrt" : n === "3" ? "cbrt" : `rac${n}`;
    const apres = s.slice(i + m[0].length);
    if (apres.trimStart().startsWith("(")) {
      s = s.slice(0, i) + nom + apres.trimStart();
    } else {
      const o = OPERANDE.exec(apres);
      if (!o) {
        s = s.slice(0, i) + nom + apres;
        break;
      }
      s = s.slice(0, i) + `${nom}(${o[1]})` + apres.slice(o[0].length);
    }
  }
  // Exposants en chiffres supérieurs restants : « x⁷ » → « x^(7) ».
  s = s.replace(SUP_RE, (m) => `^(${m.split("").map((c) => SUP[c]).join("")})`);
  // « xsqrt(x) », « xsin(x) », « usqrt(u) » : une lettre collée devant un nom de fonction (l'évaluateur lirait un seul mot).
  s = s.replace(/([xu])(?=(sqrt|cbrt|rac\d+|sin|cos|tan|pi)(?![a-z]))/gi, "$1 ");
  // « sin^2(…) », « sin^(2)(…) » → « (sin(…))^2 ».
  const PUISS = /(?<![a-zA-Z])(sin|cos|tan)\s*\^\s*\(?\s*(\d+)\s*\)?\s*\(/i;
  for (let garde = 0; garde < 12; garde++) {
    const m = PUISS.exec(s);
    if (!m) break;
    const ouv = m.index + m[0].length - 1;
    const ferm = fermante(s, ouv);
    if (ferm < 0) break;
    s = s.slice(0, m.index) + `(${m[1]}(${s.slice(ouv + 1, ferm)}))^${m[2]}` + s.slice(ferm + 1);
  }
  // « sin x », « sin 2x », « sinx » → « sin(x) », « sin(2x) ».
  s = s.replace(/(?<![a-zA-Z])(sin|cos|tan)\s*(\d*(?:[.,]\d+)?\s*[xu])(?![a-zA-Z(^])/gi, "$1($2)");
  // Argument de chaque appel trigonométrique converti en degrés (l'évaluateur partagé lit des degrés).
  const appels: number[] = [];
  const TRIG = /(?<![a-zA-Z])(sin|cos|tan)\s*\(/gi;
  let m: RegExpExecArray | null;
  while ((m = TRIG.exec(s))) appels.push(m.index + m[0].length - 1);
  for (const ouv of appels.reverse()) {
    const ferm = fermante(s, ouv);
    if (ferm < 0) continue;
    s = s.slice(0, ouv + 1) + `${DEG}*(` + s.slice(ouv + 1, ferm) + ")" + s.slice(ferm);
  }
  return s;
}

/** Une lettre autre que la variable attendue (et que les noms de fonctions) a-t-elle été écrite ? */
function autreLettre(s: string, variable: string): boolean {
  const mots = s.toLowerCase().match(/[a-z]+/g) ?? [];
  const permis = new Set(["sin", "cos", "tan", "sqrt", "cbrt", "rac", "racine", "pi", "abs", variable]);
  return mots.some((w) => !permis.has(w) && !/^rac\d*$/.test(w) && !w.split("").every((c) => c === variable || c === "x" || c === "u") && !/^(pi|x|u)+$/.test(w));
}

/** Expression en `variable` (x par défaut) : fonction numérique, `null` si illisible, « autre » si elle contient
 * l'autre lettre (x dans une expression en u, u dans une expression en x). */
export function lireFonction(brut: string, variable: "x" | "u" = "x"): ((v: number) => number) | null | "autre" {
  const s0 = (brut ?? "").trim().replace(/^[a-zA-Z]\s*[′'’]*\s*\(\s*[xu]\s*\)\s*=/, "");
  if (s0.trim() === "") return null;
  const s = preparerSaisie(s0).replace(/,/g, ".");
  const autre = variable === "x" ? "u" : "x";
  if (new RegExp(`(?<![a-z])${autre}(?![a-z])`, "i").test(s.replace(/\b(sin|cos|tan|sqrt|cbrt|racine|rac\d*|abs|pi)\b/gi, ""))) return "autre";
  if (autreLettre(s, variable)) return null;
  const evaluer = (v: number) => (variable === "x" ? evaluerExpressionGenerale(s, v) : evaluerExpressionGenerale(s, Number.NaN, { u: v }));
  try {
    for (const t of [0.37, 1.21, 2.6, -0.83, 4.3]) {
      const r = evaluer(t);
      if (Number.isFinite(r)) return evaluer;
    }
    // Lisible mais jamais finie sur ces points (ex. sqrt(-x-9)) : on garde la fonction, elle sera jugée fausse.
    evaluer(0.37);
    return evaluer;
  } catch {
    return null;
  }
}

/** Égalité numérique en plusieurs points (tolérance relative), au moins `min` points où la cible est finie. */
export function memesValeurs(f: (v: number) => number, cible: (v: number) => number, points: number[], min = 4): boolean {
  let n = 0;
  for (const p of points) {
    const c = cible(p);
    if (!Number.isFinite(c) || Math.abs(c) > 1e7) continue;
    let y: number;
    try {
      y = f(p);
    } catch {
      return false;
    }
    if (!Number.isFinite(y) || Math.abs(y - c) > 1e-7 * Math.max(1, Math.abs(c))) return false;
    n++;
  }
  return n >= min;
}

/** Nombre tapé (√, ∛, π, fractions, virgule) : `null` si illisible. */
export function lireNombreD(brut: string): number | null {
  const t = (brut ?? "").trim();
  if (t === "") return null;
  const i = Math.max(t.lastIndexOf("="), t.lastIndexOf("≈"));
  const s = preparerSaisie(i >= 0 ? t.slice(i + 1) : t);
  return lireNombre56(s);
}

/** Valeurs d'une liste (socle, mode `liste` : jointes par « ; ») ; `[]` pour « aucune » ; `null` si un morceau est illisible. */
export function lireListeD(brut: string): number[] | null {
  const s = (brut ?? "").trim();
  if (/^aucun(e)?$/i.test(s)) return [];
  const m = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
  if (m.length === 0) return null;
  const v = m.map(lireNombreD);
  return v.some((x) => x === null) ? null : (v as number[]);
}

export const proche = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** Même ensemble de valeurs (ordre libre, doublons ignorés). */
export function memeEnsemble(v: number[], att: number[]): boolean {
  const uniq = v.filter((x, i) => v.findIndex((y) => proche(x, y)) === i);
  return uniq.length === att.length && att.every((a) => uniq.some((x) => proche(x, a)));
}

/** Une valeur décimale tapée (« 0,845 ») proche d'une valeur attendue IRRATIONNELLE, sans lui être égale. */
export function decimalApproche(morceaux: string[], att: number[]): boolean {
  return morceaux.some((m) => {
    const t = m.trim().replace(/^[a-zA-Z_]\w*\s*(?:_?\{?\d\}?)?\s*=/, "");
    if (!/^[-−]?\d+[.,]\d+$/.test(t)) return false;
    const x = Number(t.replace(",", ".").replace("−", "-"));
    return att.some((a) => !proche(x, a) && Math.abs(x - a) < 0.05 && !Number.isInteger(Math.round(a * 1e6) / 1e6 * 1e3));
  });
}

/* ------------------------------------------------------------------------------------------------
 * Écritures KaTeX
 * ---------------------------------------------------------------------------------------------- */

/** Entier en chiffres supérieurs, pour un texte brut : supT(−3) = « ⁻³ ». */
export function supT(n: number): string {
  const S = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  return `${n < 0 ? "⁻" : ""}${String(Math.abs(n)).split("").map((c) => S[Number(c)]).join("")}`;
}
/** Nombre en texte brut : « − » typographique, virgule décimale. */
export const nbT = (x: number) => String(x).replace("-", "−").replace(".", ",");

/** √ ou ⁿ√ en KaTeX. */
export const radL = (n: number, interieur: string) => (n === 2 ? `\\sqrt{${interieur}}` : `\\sqrt[${n}]{${interieur}}`);

/** √N = k√m, m sans facteur carré. */
export function simplifierRacine(N: number): { k: number; m: number } {
  let k = 1;
  let m = N;
  for (let d = 2; d * d <= m; d++) {
    while (m % (d * d) === 0) {
      m /= d * d;
      k *= d;
    }
  }
  return { k, m };
}

/** Nombre entier entre parenthèses s'il est négatif (facteur, base). */
export const parN = (k: number): string => (k < 0 ? `(${k})` : `${k}`);
/** « +3 », « -2 », « » : terme constant. */
export const termeL = (b: number) => (b === 0 ? "" : b > 0 ? `+${b}` : `-${-b}`);
/** Coefficient devant une lettre : « », « - », « 3 ». */
export const coefL = (c: number) => (c === 1 ? "" : c === -1 ? "-" : `${c}`);
/** « ax+b » propre : « 3x-4 », « -x+2 », « 2x ». */
export const affineL = (a: number, b: number, v = "x") => `${coefL(a)}${v}${termeL(b)}`;
