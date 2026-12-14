/**
 * Lecture des ÉQUATIONS et EXPRESSIONS du PREMIER DEGRÉ tapées par l'élève (56gen153–164, « Géométrie analytique de
 * l'espace », chantier GÉNÉRATEURS A) : équation d'un plan (« 2x − 3y + z = 5 », « 3(x − 2) + 9(y − 5) = −4(z − 8) »,
 * « (x − 2)/3 = (y + 1)/2 »), coordonnée en fonction d'un paramètre (« 2 + 3λ », « 2+3l », « −k + 4 »), condition en m.
 *
 * - Jamais de blocage de frappe : on LIT ce qui a été tapé ; `null` = illisible (l'écran le dit sans tentative).
 * - Acceptés : virgule ou point décimal, « − – — », « · × * », « ÷ / », parenthèses, produit implicite (« 3x »,
 *   « 2(x − 1) », « (x+1)3 »), division par un NOMBRE seulement, préfixe « π ≡ … » ou « d ≡ … » retiré.
 * - Variables : celles qu'on autorise (`vars`, noms canoniques) ; alias tapables : λ ← « l », « lambda », « λ » ;
 *   μ ← « mu », « µ », « μ » ; θ ← « theta ». Toute autre lettre = illisible.
 * - Une expression non linéaire (« x·y », « x/y », « x^2 ») = illisible.
 *
 * Rendu KaTeX (`latexEcrit`) : l'aperçu en direct au-dessus du champ montre ce qui a été tapé, mis en forme
 * (fractions, λ), sans rien juger.
 */

export interface Affine {
  /** Coefficient de chaque variable (nom canonique). */
  coef: Record<string, number>;
  c: number;
}

type Noeud =
  | { k: "nb"; v: number; txt: string }
  | { k: "var"; n: string }
  | { k: "neg"; a: Noeud }
  | { k: "op"; op: "+" | "-" | "*" | "/"; a: Noeud; b: Noeud; implicite?: boolean }
  | { k: "par"; a: Noeud };

/** Alias tapables → nom canonique. */
const ALIAS: [RegExp, string][] = [
  [/^(lambda|λ|l)/i, "λ"],
  [/^(mu|µ|μ)/i, "μ"],
  [/^(theta|θ)/i, "θ"],
];

type Jeton = { t: "nb"; v: number; txt: string } | { t: "var"; n: string } | { t: "sym"; s: string };

function normaliser(texte: string): string {
  return (texte ?? "")
    .replace(/[−–—]/g, "-")
    .replace(/[·×∙•]/g, "*")
    .replace(/÷/g, "/")
    .replace(/ | /g, " ")
    .trim();
}

function jetons(s: string, vars: string[]): Jeton[] | null {
  const out: Jeton[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === " ") {
      i++;
      continue;
    }
    const m = /^\d+([.,]\d+)?/.exec(s.slice(i));
    if (m) {
      out.push({ t: "nb", v: Number(m[0].replace(",", ".")), txt: m[0].replace(".", ",") });
      i += m[0].length;
      continue;
    }
    if ("+-*/()=".includes(ch)) {
      out.push({ t: "sym", s: ch });
      i++;
      continue;
    }
    // Variable : nom canonique autorisé (x, y, z, m, t, k…) ou alias (lambda, l, mu, theta).
    let trouve = false;
    for (const [re, nom] of ALIAS) {
      const a = re.exec(s.slice(i));
      if (a && vars.includes(nom)) {
        out.push({ t: "var", n: nom });
        i += a[0].length;
        trouve = true;
        break;
      }
    }
    if (trouve) continue;
    if (vars.includes(ch)) {
      out.push({ t: "var", n: ch });
      i++;
      continue;
    }
    if (vars.includes(ch.toLowerCase()) && /[XYZ]/.test(ch)) {
      out.push({ t: "var", n: ch.toLowerCase() });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

/** Analyse descendante : somme → produit → unaire → atome (produit implicite entre atomes accolés). */
function analyser(js: Jeton[]): Noeud | null {
  let p = 0;
  const voir = () => js[p];
  const estSym = (s: string) => voir()?.t === "sym" && (voir() as { s: string }).s === s;
  function somme(): Noeud | null {
    let a = produit();
    if (!a) return null;
    while (estSym("+") || estSym("-")) {
      const op = (js[p++] as { s: string }).s as "+" | "-";
      const b = produit();
      if (!b) return null;
      a = { k: "op", op, a, b };
    }
    return a;
  }
  function produit(): Noeud | null {
    let a = unaire();
    if (!a) return null;
    for (;;) {
      if (estSym("*") || estSym("/")) {
        const op = (js[p++] as { s: string }).s as "*" | "/";
        const b = unaire();
        if (!b) return null;
        a = { k: "op", op, a, b };
        continue;
      }
      // Produit implicite : nombre, variable ou parenthèse qui suit directement.
      const j = voir();
      if (j && (j.t === "nb" || j.t === "var" || (j.t === "sym" && j.s === "("))) {
        const b = atome();
        if (!b) return null;
        a = { k: "op", op: "*", a, b, implicite: true };
        continue;
      }
      return a;
    }
  }
  function unaire(): Noeud | null {
    if (estSym("-")) {
      p++;
      const a = unaire();
      return a ? { k: "neg", a } : null;
    }
    if (estSym("+")) {
      p++;
      return unaire();
    }
    return atome();
  }
  function atome(): Noeud | null {
    const j = voir();
    if (!j) return null;
    if (j.t === "nb") {
      p++;
      return { k: "nb", v: j.v, txt: j.txt };
    }
    if (j.t === "var") {
      p++;
      return { k: "var", n: j.n };
    }
    if (j.s === "(") {
      p++;
      const a = somme();
      if (!a || !estSym(")")) return null;
      p++;
      return { k: "par", a };
    }
    return null;
  }
  const r = somme();
  return r && p === js.length ? r : null;
}

const estConstante = (a: Affine) => Object.values(a.coef).every((v) => Math.abs(v) < 1e-12);
const echelle = (a: Affine, k: number): Affine => ({ coef: Object.fromEntries(Object.entries(a.coef).map(([n, v]) => [n, v * k])), c: a.c * k });
function somme2(a: Affine, b: Affine, signe: 1 | -1): Affine {
  const coef: Record<string, number> = { ...a.coef };
  for (const [n, v] of Object.entries(b.coef)) coef[n] = (coef[n] ?? 0) + signe * v;
  return { coef, c: a.c + signe * b.c };
}

function evaluer(n: Noeud): Affine | null {
  switch (n.k) {
    case "nb":
      return { coef: {}, c: n.v };
    case "var":
      return { coef: { [n.n]: 1 }, c: 0 };
    case "neg": {
      const a = evaluer(n.a);
      return a ? echelle(a, -1) : null;
    }
    case "par":
      return evaluer(n.a);
    case "op": {
      const a = evaluer(n.a);
      const b = evaluer(n.b);
      if (!a || !b) return null;
      if (n.op === "+") return somme2(a, b, 1);
      if (n.op === "-") return somme2(a, b, -1);
      if (n.op === "*") {
        if (estConstante(a)) return echelle(b, a.c);
        if (estConstante(b)) return echelle(a, b.c);
        return null;
      }
      if (!estConstante(b) || Math.abs(b.c) < 1e-12) return null;
      return echelle(a, 1 / b.c);
    }
  }
}

/** Retire un préfixe de nom (« π ≡ », « d ≡ ») ; jamais un « = » (il fait partie de l'équation). */
function sansPrefixe(s: string): string {
  const i = s.lastIndexOf("≡");
  return i >= 0 ? s.slice(i + 1) : s;
}

/** Expression du premier degré en `vars` (`null` : illisible). Un préfixe « x = », « y = »… (UNE variable avant le
 * dernier « = ») est retiré : l'élève peut taper « x = 2 + 3λ » dans le champ « x = ». */
export function lireAffine(texte: string, vars: string[], prefixes: string[] = ["x", "y", "z"]): Affine | null {
  let s = sansPrefixe(normaliser(texte));
  const i = s.lastIndexOf("=");
  if (i >= 0) {
    const gauche = s.slice(0, i).replace(/\s/g, "").toLowerCase();
    if (!prefixes.includes(gauche) && !/^[a-z]_?\{?[a-z0-9]*\}?$/i.test(gauche)) return null;
    s = s.slice(i + 1);
  }
  const js = jetons(s, vars);
  if (!js || js.length === 0) return null;
  const n = analyser(js);
  return n ? evaluer(n) : null;
}

/** Équation du premier degré en `vars` : coefficients et second membre (Σ coef·v = d). `null` : illisible (pas de « = »,
 * plusieurs « = », non linéaire, lettre inconnue). */
export function lireEquation(texte: string, vars: string[]): { coef: number[]; d: number } | null {
  const s = sansPrefixe(normaliser(texte));
  const morceaux = s.split("=");
  if (morceaux.length !== 2) return null;
  const g = lireMembre(morceaux[0], vars);
  const dr = lireMembre(morceaux[1], vars);
  if (!g || !dr) return null;
  const diff = somme2(g, dr, -1);
  return { coef: vars.map((v) => diff.coef[v] ?? 0), d: -diff.c };
}

function lireMembre(s: string, vars: string[]): Affine | null {
  const js = jetons(s, vars);
  if (!js || js.length === 0) return null;
  const n = analyser(js);
  return n ? evaluer(n) : null;
}

/** Deux équations proportionnelles (facteur non nul) : même plan, même condition. */
export function proportionnelles(a: { coef: number[]; d: number }, b: { coef: number[]; d: number }): boolean {
  const va = [...a.coef, a.d];
  const vb = [...b.coef, b.d];
  const i = vb.findIndex((x) => Math.abs(x) > 1e-12);
  if (i < 0 || Math.abs(va[i]) < 1e-12) return false;
  const k = va[i] / vb[i];
  const tol = 1e-9 * Math.max(1, ...va.map(Math.abs));
  return va.every((x, j) => Math.abs(x - k * vb[j]) <= tol);
}

/* ------------------------------------------------------------------------------------------------
 * Aperçu KaTeX de ce qui a été tapé
 * ---------------------------------------------------------------------------------------------- */

const VAR_L: Record<string, string> = { "λ": "\\lambda", "μ": "\\mu", "θ": "\\theta" };

function latexNoeud(n: Noeud): string {
  switch (n.k) {
    case "nb":
      return n.txt.replace(",", "{,}");
    case "var":
      return VAR_L[n.n] ?? n.n;
    case "neg":
      return `-${latexNoeud(n.a)}`;
    case "par":
      return `\\left(${latexNoeud(n.a)}\\right)`;
    case "op": {
      if (n.op === "/") {
        const sp = (x: Noeud) => (x.k === "par" ? x.a : x);
        return `\\dfrac{${latexNoeud(sp(n.a))}}{${latexNoeud(sp(n.b))}}`;
      }
      const a = latexNoeud(n.a);
      const b = latexNoeud(n.b);
      if (n.op === "+") return b.startsWith("-") ? `${a}${b}` : `${a}+${b}`;
      if (n.op === "-") return `${a}-${n.b.k === "neg" ? `\\left(${b}\\right)` : b}`;
      return n.implicite ? `${a}${n.b.k === "nb" ? "\\cdot " : ""}${b}` : `${a}\\cdot ${b}`;
    }
  }
}

/** Ce qui a été tapé, mis en forme KaTeX (`null` tant que ce n'est pas lisible). */
export function latexEcrit(texte: string, vars: string[]): string | null {
  const s = sansPrefixe(normaliser(texte));
  if (s === "") return null;
  const parts = s.split("=");
  const rendus: string[] = [];
  for (const m of parts) {
    if (m.trim() === "") return null;
    const js = jetons(m, vars);
    if (!js) return null;
    const n = analyser(js);
    if (!n) return null;
    rendus.push(latexNoeud(n));
  }
  return rendus.join("=");
}
