import type { Q } from "./rationnel";
import { divQ, estNulQ, fois, oppose, plus, q, Q0, Q1 } from "./rationnel";

/**
 * Lecture EXACTE d'une saisie algébrique en polynôme à coefficients rationnels (56gen165–176) : nombres (virgule ou
 * point, fraction a ⁄ b), variables nommées (λ, μ, m, x, y, z, L1, L2, L3… avec leurs alias), + − · × * ⁄ ^ et
 * parenthèses, produit implicite (« 3λ », « 2(m − 1) », « −xy »). Division seulement par une constante non nulle.
 * Toute autre lettre, ou une écriture incomplète, rend `null` (saisie illisible, jamais une valeur au hasard).
 * Sert aux nombres (`lireQ`), aux expressions en λ, μ (ensemble des solutions), en m (déterminant d'un système à
 * paramètre), aux équations de plan et aux opérations sur les lignes (« 3L2 − 2L1 »).
 */

/** Monôme → coefficient ; la clé est la liste triée « nom^exposant » jointe par « * » (« » pour la constante). */
export type Poly = Map<string, Q>;

export interface Variable {
  nom: string;
  alias: string[];
}

const cle = (m: Record<string, number>) =>
  Object.keys(m)
    .filter((k) => m[k] > 0)
    .sort()
    .map((k) => `${k}^${m[k]}`)
    .join("*");
const decle = (c: string): Record<string, number> => {
  const r: Record<string, number> = {};
  if (c === "") return r;
  for (const p of c.split("*")) {
    const [n, e] = p.split("^");
    r[n] = Number(e);
  }
  return r;
};

const constante = (a: Q): Poly => (estNulQ(a) ? new Map() : new Map([["", a]]));
function ajouter(a: Poly, b: Poly): Poly {
  const r = new Map(a);
  for (const [k, v] of b) {
    const s = plus(r.get(k) ?? Q0, v);
    if (estNulQ(s)) r.delete(k);
    else r.set(k, s);
  }
  return r;
}
const negatif = (a: Poly): Poly => new Map([...a].map(([k, v]) => [k, oppose(v)]));
function multiplier(a: Poly, b: Poly): Poly {
  let r: Poly = new Map();
  for (const [ka, va] of a)
    for (const [kb, vb] of b) {
      const ma = decle(ka);
      const mb = decle(kb);
      for (const [n, e] of Object.entries(mb)) ma[n] = (ma[n] ?? 0) + e;
      r = ajouter(r, new Map([[cle(ma), fois(va, vb)]]));
    }
  return r;
}
export const constanteDe = (p: Poly): Q | null => {
  for (const k of p.keys()) if (k !== "") return null;
  return p.get("") ?? Q0;
};
export const coefficient = (p: Poly, monome: string): Q => p.get(monome) ?? Q0;
/** Degré total. */
export const degre = (p: Poly) => Math.max(0, ...[...p.keys()].map((k) => Object.values(decle(k)).reduce((s, e) => s + e, 0)));
export const polyNul = (p: Poly) => p.size === 0;
export const differencePoly = (a: Poly, b: Poly) => ajouter(a, negatif(b));
export const sommePoly = ajouter;
export const produitPoly = multiplier;
export const constPoly = constante;
export const varPoly = (nom: string): Poly => new Map([[`${nom}^1`, Q1]]);

/** Valeur numérique en un point (vérification approchée, aperçu). */
export function evaluerPoly(p: Poly, valeurs: Record<string, number>): number {
  let s = 0;
  for (const [k, v] of p) {
    let t = v.n / v.d;
    for (const [n, e] of Object.entries(decle(k))) t *= (valeurs[n] ?? NaN) ** e;
    s += t;
  }
  return s;
}

/** Substitution EXACTE d'une variable par un polynôme. */
export function substituer(p: Poly, nom: string, par: Poly): Poly {
  let r: Poly = new Map();
  for (const [k, v] of p) {
    const m = decle(k);
    const e = m[nom] ?? 0;
    delete m[nom];
    let t: Poly = new Map([[cle(m), v]]);
    for (let i = 0; i < e; i++) t = multiplier(t, par);
    r = ajouter(r, t);
  }
  return r;
}

type Jeton = { t: "n"; v: Q } | { t: "v"; v: string } | { t: "o"; v: string };

const CHIFFRES_INDICE: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };

function jetons(texte: string, vars: Variable[]): Jeton[] | null {
  const s = texte
    .replace(/[−–—]/g, "-")
    .replace(/[·×∙•]/g, "*")
    .replace(/[÷:]/g, "/")
    .replace(/[₀-₉]/g, (c) => CHIFFRES_INDICE[c])
    .replace(/²/g, "^2")
    .replace(/³/g, "^3");
  const noms: [string, string][] = [];
  for (const v of vars) for (const a of [v.nom, ...v.alias]) noms.push([a.toLowerCase(), v.nom]);
  noms.sort((a, b) => b[0].length - a[0].length);
  const r: Jeton[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " " || c === "\t" || c === " " || c === " ") {
      i++;
      continue;
    }
    if (/[0-9.,]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.,]/.test(s[j])) j++;
      const brut = s.slice(i, j).replace(",", ".");
      if ((brut.match(/\./g) ?? []).length > 1 || brut === ".") return null;
      const [ent, dec = ""] = brut.split(".");
      r.push({ t: "n", v: q(Number(`${ent || "0"}${dec}`), 10 ** dec.length) });
      i = j;
      continue;
    }
    if ("+-*/^()".includes(c)) {
      r.push({ t: "o", v: c });
      i++;
      continue;
    }
    if (/[A-Za-zÀ-ÿα-ωΑ-Ωµ]/.test(c)) {
      // Plus long nom connu à cette position (« lambda », « mu », « L2 », « x »).
      const bas = s.slice(i).toLowerCase();
      const trouve = noms.find(([a]) => bas.startsWith(a));
      if (!trouve) return null;
      r.push({ t: "v", v: trouve[1] });
      i += trouve[0].length;
      continue;
    }
    return null;
  }
  return r;
}

class Lecteur {
  private i = 0;
  private readonly j: Jeton[];
  constructor(j: Jeton[]) {
    this.j = j;
  }
  fin() {
    return this.i >= this.j.length;
  }
  private voir() {
    return this.j[this.i];
  }
  private op(c: string) {
    const x = this.voir();
    if (x && x.t === "o" && x.v === c) {
      this.i++;
      return true;
    }
    return false;
  }
  somme(): Poly {
    let signe = 1;
    if (this.op("+")) signe = 1;
    else if (this.op("-")) signe = -1;
    let r = this.produit();
    if (signe < 0) r = negatif(r);
    for (;;) {
      if (this.op("+")) r = ajouter(r, this.produit());
      else if (this.op("-")) r = ajouter(r, negatif(this.produit()));
      else return r;
    }
  }
  private debutFacteur() {
    const x = this.voir();
    return !!x && (x.t === "n" || x.t === "v" || (x.t === "o" && x.v === "("));
  }
  private produit(): Poly {
    let r = this.puissance();
    for (;;) {
      if (this.op("*")) r = multiplier(r, this.signeOuPuissance());
      else if (this.op("/")) {
        const d = this.signeOuPuissance();
        const c = constanteDe(d);
        if (!c || estNulQ(c)) throw new Error("division");
        r = multiplier(r, constante(divQ(Q1, c)));
      } else if (this.debutFacteur()) r = multiplier(r, this.puissance());
      else return r;
    }
  }
  private signeOuPuissance(): Poly {
    if (this.op("-")) return negatif(this.puissance());
    if (this.op("+")) return this.puissance();
    return this.puissance();
  }
  private puissance(): Poly {
    const b = this.atome();
    if (this.op("^")) {
      const x = this.voir();
      let e: Q | null = null;
      if (x && x.t === "n") {
        e = x.v;
        this.i++;
      } else if (this.op("(")) {
        const p = this.somme();
        if (!this.op(")")) throw new Error(")");
        e = constanteDe(p);
      }
      if (!e || e.d !== 1 || e.n < 0 || e.n > 6) throw new Error("exposant");
      let r: Poly = constante(Q1);
      for (let k = 0; k < e.n; k++) r = multiplier(r, b);
      return r;
    }
    return b;
  }
  private atome(): Poly {
    const x = this.voir();
    if (!x) throw new Error("fin");
    if (x.t === "n") {
      this.i++;
      return constante(x.v);
    }
    if (x.t === "v") {
      this.i++;
      return varPoly(x.v);
    }
    if (this.op("(")) {
      const p = this.somme();
      if (!this.op(")")) throw new Error(")");
      return p;
    }
    throw new Error("atome");
  }
}

/** Polynôme lu dans `texte` (variables `vars` seulement), ou `null` si la saisie est illisible. */
export function lirePoly(texte: string, vars: Variable[]): Poly | null {
  const j = jetons(texte ?? "", vars);
  if (!j || j.length === 0) return null;
  try {
    const l = new Lecteur(j);
    const p = l.somme();
    return l.fin() ? p : null;
  } catch {
    return null;
  }
}

/** Nombre exact (« −7/3 », « 2,5 », « 3·4 − 1 ») ; préfixe « … = » toléré ; `null` si illisible. */
export function lireQ(texte: string): Q | null {
  let t = (texte ?? "").trim();
  const i = t.lastIndexOf("=");
  if (i >= 0) t = t.slice(i + 1);
  const p = lirePoly(t, []);
  return p ? constanteDe(p) : null;
}

/** Variables usuelles. */
export const LAMBDA: Variable = { nom: "λ", alias: ["lambda", "lamda", "l"] };
export const MU: Variable = { nom: "μ", alias: ["mu", "µ"] };
export const PARAM_M: Variable = { nom: "m", alias: [] };
export const XYZ: Variable[] = [
  { nom: "x", alias: [] },
  { nom: "y", alias: [] },
  { nom: "z", alias: [] },
];
export const LIGNES: Variable[] = [1, 2, 3].map((k) => ({ nom: `L${k}`, alias: [`l${k}`] }));

/** Polynôme en une lettre → coefficients du degré 0 au degré n. */
export function coefficientsUneVariable(p: Poly, nom: string): Q[] | null {
  const r: Q[] = [];
  for (const [k, v] of p) {
    const m = decle(k);
    const autres = Object.keys(m).filter((n) => n !== nom);
    if (autres.length) return null;
    const e = m[nom] ?? 0;
    while (r.length <= e) r.push(Q0);
    r[e] = v;
  }
  return r.length ? r : [Q0];
}

/** Partie linéaire d'un polynôme de degré ≤ 1 : coefficients des `noms` et constante ; `null` si degré > 1 ou autre
 * variable. */
export function formeAffine(p: Poly, noms: string[]): { coefs: Q[]; constante: Q } | null {
  const coefs = noms.map(() => Q0);
  let c = Q0;
  for (const [k, v] of p) {
    if (k === "") {
      c = v;
      continue;
    }
    const i = noms.findIndex((n) => k === `${n}^1`);
    if (i < 0) return null;
    coefs[i] = v;
  }
  return { coefs, constante: c };
}
