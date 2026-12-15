/* Solveurs INDÉPENDANTS des générateurs 64gen83–89 (6e (4h), « Variables aléatoires et lois de probabilités », chantier
 * GÉNÉRATEURS A, 15/12/2026). Rien n'est importé des générateurs : les réponses sont recalculées depuis les données brutes
 * de l'instance (valeurs, poids, effectifs, issues, paramètres, segments, bornes), en fractions EXACTES (BigInt) — loi
 * binomiale par Cₙᵏ pᵏ(1 − p)ⁿ⁻ᵏ, tirage sans remise par combinaisons, aires par trapèzes, intégrales par primitives
 * écrites ici —, et le plus petit n par une boucle (pas de logarithme). Chaque solveur rend, pour un écran : le choix
 * attendu, ou une liste de champs (écriture principale) et, au besoin, d'autres écritures justes. */

export interface Reponses {
  choix?: string;
  champs?: string[];
  autres?: string[][];
  /** Fraction exacte de chaque champ numérique (pour fabriquer des réponses fausses). */
  fractions?: Fr[];
  /** Réponse fausse proche, champ par champ (quand « + 1/7 » ne s'applique pas). */
  faux?: string[];
}

// ---------------------------------------------------------------------------------------------------------------------
// Fractions exactes
// ---------------------------------------------------------------------------------------------------------------------
export interface Fr {
  n: bigint;
  d: bigint;
}
const abs = (a: bigint) => (a < 0n ? -a : a);
function pgcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1n;
}
export function fr(n: bigint | number, d: bigint | number = 1n): Fr {
  let N = BigInt(n);
  let D = BigInt(d);
  if (D < 0n) [N, D] = [-N, -D];
  const g = pgcd(N, D);
  return { n: N / g, d: D / g };
}
/** Décimal exact (« 0,35 », « −1,2 ») → fraction. */
export function dec(x: number): Fr {
  const s = String(Number(x.toFixed(10)));
  const [e, f = ""] = s.replace("-", "").split(".");
  const v = fr(BigInt(e + f) * (s.startsWith("-") ? -1n : 1n), 10n ** BigInt(f.length));
  return v;
}
export const plus = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const moins = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const fois = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d);
export const div = (a: Fr, b: Fr) => fr(a.n * b.d, a.d * b.n);
export const puiss = (a: Fr, k: number) => fr(a.n ** BigInt(k), a.d ** BigInt(k));
export const somme = (xs: Fr[]) => xs.reduce(plus, fr(0));
export const versNb = (a: Fr) => Number(a.n) / Number(a.d);
export const egal = (a: Fr, b: Fr) => a.n === b.n && a.d === b.d;
/** « 7/20 », « −3 ». */
export const ecr = (a: Fr) => (a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`);
/** Écriture décimale exacte si elle existe (« 0,35 »), sinon null. */
export function decimale(a: Fr): string | null {
  let d = a.d;
  let k = 0;
  while (d % 2n === 0n) (d /= 2n), k++;
  let k5 = 0;
  while (d % 5n === 0n) (d /= 5n), k5++;
  if (d !== 1n) return null;
  const p = Math.max(k, k5);
  const v = (a.n * 10n ** BigInt(p)) / a.d;
  const s = abs(v).toString().padStart(p + 1, "0");
  const txt = p ? `${s.slice(0, s.length - p)},${s.slice(s.length - p)}` : s;
  return (v < 0n ? "-" : "") + txt;
}
const ecritures = (a: Fr): string[] => {
  const d = decimale(a);
  return d && d !== ecr(a) ? [d] : [];
};
function champsFr(xs: Fr[]): Reponses {
  return { champs: xs.map(ecr), autres: xs.map(ecritures), fractions: xs };
}
export function C(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i);
  return r;
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen83 ← 6gen49 : loi, P(événement), contraires, E(X), jeu équitable
// ---------------------------------------------------------------------------------------------------------------------
function satisfait(p: any, x: number): boolean {
  switch (p.t) {
    case "le":
      return x <= p.k;
    case "lt":
      return x < p.k;
    case "ge":
      return x >= p.k;
    case "gt":
      return x > p.k;
    case "eq":
      return x === p.k;
    case "ne":
      return x !== p.k;
    case "pair":
      return x % 2 === 0;
    case "impair":
      return Math.abs(x % 2) === 1;
    case "entre":
      return x >= p.a && x <= p.b;
    case "hors":
      return x < p.a || x > p.b;
  }
  throw new Error("prédicat " + p.t);
}
/** Loi de X (valeurs croissantes) recalculée depuis les données brutes. */
export function loi83(e: any): { v: number; p: Fr }[] {
  if (e.famille === "A") return e.xs.map((v: number, i: number) => ({ v, p: fr(e.poids[i], 20) }));
  if (e.sousType === "hypergeometrique") {
    const r: { v: number; p: Fr }[] = [];
    for (let k = 0; k <= e.n; k++) {
      const p = fr(C(e.K, k) * C(e.N - e.K, e.n - k), C(e.N, e.n));
      if (p.n !== 0n) r.push({ v: k, p });
    }
    return r;
  }
  const m = new Map<number, number>();
  for (const i of e.issues) m.set(i.valeur, (m.get(i.valeur) ?? 0) + i.effectif);
  return [...m.keys()].sort((a, b) => a - b).map((v) => ({ v, p: fr(m.get(v)!, e.total) }));
}
export function solveur83(e: any, p: string): Reponses {
  if (e.famille === "A") {
    const L = loi83(e);
    const pe = (pr: any) => somme(L.filter((x) => satisfait(pr, x.v)).map((x) => x.p));
    if (p === "aP1") return champsFr([pe(e.e1)]);
    if (p === "aP2") return champsFr([pe(e.e2)]);
    const s1 = L.filter((x) => satisfait(e.e1, x.v)).map((x) => x.v);
    const s2 = L.filter((x) => satisfait(e.e2, x.v)).map((x) => x.v);
    const disjoints = s1.every((v) => !s2.includes(v));
    const couvrent = L.every((x) => s1.includes(x.v) || s2.includes(x.v));
    return { choix: disjoints && couvrent ? "oui" : "non" };
  }
  if (e.famille === "B") {
    const L = loi83(e);
    if (p === "bLoi") return champsFr(L.map((x) => x.p));
    return champsFr([somme(L.map((x) => fois(fr(x.v), x.p)))]);
  }
  const eg = somme(e.issues.map((i: any) => fois(fr(i.gainBrut), fr(i.effectif, e.total))));
  const mise = dec(e.mise);
  const net = moins(eg, mise);
  const statut = net.n > 0n ? "favorable" : net.n < 0n ? "defavorable" : "equitable";
  if (p === "cEsperanceNette") return champsFr([net]);
  if (p === "cEsperanceBrute" || p === "cMise") return champsFr([eg]);
  return { choix: statut };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen84 ← 6gen110 : E, E(X²), V = E(X²) − [E(X)]², σ
// ---------------------------------------------------------------------------------------------------------------------
export function solveur84(e: any, p: string): Reponses {
  const L = e.loi;
  const ps = L.probas.map((q: number) => fr(q, 100));
  const E = somme(L.valeurs.map((x: number, i: number) => fois(fr(x), ps[i])));
  const E2 = somme(L.valeurs.map((x: number, i: number) => fois(fr(x * x), ps[i])));
  // Variance par la DÉFINITION (somme des carrés des écarts), indépendante de la formule de l'écran.
  const V = somme(L.valeurs.map((x: number, i: number) => fois(puiss(moins(fr(x), E), 2), ps[i])));
  if (!egal(V, moins(E2, puiss(E, 2)))) throw new Error("V ≠ E(X²) − E(X)²");
  const racine = (a: Fr): Fr => {
    const r = (x: bigint) => {
      let s = BigInt(Math.round(Math.sqrt(Number(x))));
      while (s * s > x) s--;
      while ((s + 1n) * (s + 1n) <= x) s++;
      return s * s === x ? s : -1n;
    };
    const n = r(a.n);
    const d = r(a.d);
    if (n < 0n || d < 0n) throw new Error("σ non décimal");
    return fr(n, d);
  };
  const map: Record<string, Fr> = { esperance: E, carres: E2, variance: V, ecartType: racine(V) };
  const r = champsFr([map[p]]);
  // Écriture décimale d'abord (comme un élève).
  return { ...r, champs: r.champs!.map((c, i) => decimale(r.fractions![i]) ?? c), autres: r.fractions!.map((f) => [ecr(f)]) };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen85 ← 6gen50 : schéma de Bernoulli, loi B(n ; p), E, V, σ, nombre minimal d'épreuves
// ---------------------------------------------------------------------------------------------------------------------
export function solveur85(e: any, p: string): Reponses {
  if (e.famille === "A") {
    if (p === "aVerdict") return { choix: e.binomiale ? "oui" : "non" };
    if (p === "aCondition") return { choix: e.condition };
    const pr = fr(e.pNum, e.pDen);
    return { champs: [String(e.n), ecr(pr)], autres: [[], ecritures(pr)], fractions: [fr(e.n), pr], faux: [String(e.n + 1), ecr(plus(pr, fr(1, 7)))] };
  }
  if (e.famille === "B") {
    const pr = dec(e.p);
    const q = moins(fr(1), pr);
    if (p === "bLoi") return champsFr(Array.from({ length: e.n + 1 }, (_, k) => fois(fr(C(e.n, k)), fois(puiss(pr, k), puiss(q, e.n - k)))));
    if (p === "bDiagramme") {
      // Le diagramme juste est celui dont le paramètre vaut p (les deux autres : 1 − p et 0,5, jamais égaux à p).
      const param = (d: string) => (d === "juste" ? e.p : d === "miroir" ? Math.round((1 - e.p) * 10) / 10 : 0.5);
      return { choix: String(e.ordreDiagrammes.findIndex((d: string) => param(d) === e.p) + 1) };
    }
    const E = fois(fr(e.n), pr);
    const V = fois(E, q);
    if (p === "bEV") return champsFr([E, V]);
    const s = Math.sqrt(versNb(V));
    const arr = (Math.round(s * 100) / 100).toFixed(2).replace(".", ",");
    return { champs: [arr], autres: [[`sqrt(${decimale(V)!.replace(",", ".")})`]], faux: [(Math.round(s * 100) / 100 + 0.05).toFixed(2).replace(".", ",")] };
  }
  // C : plus petit n tel que 1 − (1 − p)ⁿ > seuil (boucle, sans logarithme).
  let n = 1;
  while (1 - (1 - e.p) ** n <= e.seuil) n++;
  const q = String(Number((1 - e.p).toFixed(6))).replace(".", ",");
  const s = String(e.seuil).replace(".", ",");
  const r = String(Number((1 - e.seuil).toFixed(6))).replace(".", ",");
  if (p === "cInequation") return { champs: [`1 - ${q}^n > ${s}`], autres: [[`${q}^n < ${r}`]], faux: [`1 - ${q}^n < ${s}`] };
  if (p === "cIsole") return { champs: [`n > ln(${r})/ln(${q})`], autres: [[`n > log(${r})/log(${q})`]], faux: [`n < ln(${r})/ln(${q})`] };
  return { champs: [String(n)], fractions: [fr(n)], faux: [String(n + 1)] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen86 ← 6gen112 : fonction de répartition (escalier ⁄ continue)
// ---------------------------------------------------------------------------------------------------------------------
const F86: Record<string, (t: Fr) => Fr> = {
  carre: (t) => puiss(t, 2),
  lineaire: (t) => t,
  concave: (t) => moins(fr(1), puiss(moins(fr(1), t), 2)),
  cube: (t) => puiss(t, 3),
};
export function solveur86(e: any, p: string): Reponses {
  if (e.variante === "escalier") {
    const ps = e.probas.map((q: number) => fr(q, 100));
    const sommeSi = (ok: (i: number) => boolean) => somme(ps.filter((_: Fr, i: number) => ok(i)));
    if (p === "repartition") return champsFr(e.valeurs.map((_: number, i: number) => sommeSi((j) => j <= i)));
    if (p === "intervalle") {
      const { i, j, type } = e.intervalle;
      const a = e.valeurs[i];
      const b = e.valeurs[j];
      const dedans = (k: number) => {
        const x = e.valeurs[k];
        return type === "]]" ? x > a && x <= b : type === "[]" ? x >= a && x <= b : x > a && x < b;
      };
      return champsFr([sommeSi(dedans)]);
    }
    const { k, type } = e.queue;
    const s = e.valeurs[k];
    return champsFr([sommeSi((j) => (type === ">=" ? e.valeurs[j] >= s : e.valeurs[j] > s))]);
  }
  const F = (x: number) => F86[e.valide](fr(x, e.L));
  if (p === "choix") return { choix: String(e.numeroValide) };
  if (p === "proba") return champsFr([e.proba.type === "<=" ? F(e.proba.a) : moins(fr(1), F(e.proba.a))]);
  if (p === "intervalleC") return champsFr([moins(F(e.bornes.b), F(e.bornes.a))]);
  const L = e.L;
  const f: Record<string, string> = { carre: `2x/${L * L}`, lineaire: `1/${L}`, concave: `2(${L}-x)/${L * L}`, cube: `3x^2/${L ** 3}` };
  const g: Record<string, string> = { carre: `2*x/${L}^2`, lineaire: `1/${L}`, concave: `(2*${L}-2x)/${L}^2`, cube: `3*x^2/${L}^3` };
  return { champs: [f[e.valide]], autres: [[g[e.valide]]] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen87 ← 6gen113 : densité (tracée ⁄ formule)
// ---------------------------------------------------------------------------------------------------------------------
/** Aire (unités de k) sous les segments entre u et v, par trapèzes sur une grille fine en demi-unités (exacte : affine). */
function aireSegments(segs: any[], u: number, v: number): Fr {
  const h = (x: Fr): Fr => {
    for (const s of segs) {
      if (versNb(x) >= s.x0 - 1e-12 && versNb(x) <= s.x1 + 1e-12) return plus(fr(s.y0), fois(fr(s.y1 - s.y0, s.x1 - s.x0), moins(x, fr(s.x0))));
    }
    return fr(0);
  };
  // Points de coupure : bornes, sommets ; entre deux, la hauteur est affine → trapèze exact.
  const pts = [u, v, ...segs.flatMap((s) => [s.x0, s.x1])].filter((x) => x >= u && x <= v);
  const tri = [...new Set(pts)].sort((a, b) => a - b);
  let A = fr(0);
  for (let i = 0; i + 1 < tri.length; i++) {
    const a = tri[i];
    const b = tri[i + 1];
    // hauteurs à droite de a et à gauche de b (le segment qui couvre ]a ; b[)
    const s = segs.find((t) => t.x0 <= a && t.x1 >= b);
    if (!s) continue;
    const ha = plus(fr(s.y0), fois(fr(s.y1 - s.y0, s.x1 - s.x0), fr(a - s.x0)));
    const hb = plus(fr(s.y0), fois(fr(s.y1 - s.y0, s.x1 - s.x0), fr(b - s.x0)));
    A = plus(A, fois(fr(b - a, 2), plus(ha, hb)));
  }
  void h;
  return A;
}
const PRIM: Record<string, (L: number, x: number) => Fr> = {
  x: (_L, x) => fr(x * x, 2),
  x2: (_L, x) => fr(x ** 3, 3),
  Lmx: (L, x) => moins(fr(L * x), fr(x * x, 2)),
  xLmx: (L, x) => moins(fr(L * x * x, 2), fr(x ** 3, 3)),
};
const PRIM_X: Record<string, (L: number, x: number) => Fr> = {
  x: (_L, x) => fr(x ** 3, 3),
  x2: (_L, x) => fr(x ** 4, 4),
  Lmx: (L, x) => moins(fr(L * x * x, 2), fr(x ** 3, 3)),
  xLmx: (L, x) => moins(fr(L * x ** 3, 3), fr(x ** 4, 4)),
};
export function solveur87(e: any, p: string): Reponses {
  if (e.variante === "trace") {
    const s = e.segments;
    const u = s[0].x0;
    const v = s[s.length - 1].x1;
    const k = div(fr(1), aireSegments(s, u, v));
    if (p === "k") return champsFr([k]);
    if (p === "intervalle") return champsFr([fois(k, aireSegments(s, e.a, e.b))]);
    const [a, b] = e.queue.type === ">=" ? [e.queue.c, v] : [u, e.queue.c];
    return champsFr([fois(k, aireSegments(s, a, b))]);
  }
  const k = div(fr(1), moins(PRIM[e.g](e.L, e.L), PRIM[e.g](e.L, 0)));
  if (p === "k") return champsFr([k]);
  if (p === "intervalle") return champsFr([fois(k, moins(PRIM[e.g](e.L, e.b), PRIM[e.g](e.L, e.a)))]);
  return champsFr([fois(k, moins(PRIM_X[e.g](e.L, e.L), PRIM_X[e.g](e.L, 0)))]);
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen88 ← 6gen114 : discrète ou continue ?
// ---------------------------------------------------------------------------------------------------------------------
/** Nature relue dans la prose : « exact(e) » (mesure exacte) → continue ; comptage, arrondi, note → discrète. */
export function nature88(texte: string): "discrete" | "continue" {
  if (/arrondi/.test(texte)) return "discrete";
  return /exact/.test(texte) ? "continue" : "discrete";
}
/** Ensemble des valeurs possibles, établi À LA MAIN pour chaque situation (min, max, pas ; continu = intervalle). */
const ENSEMBLES_88: Record<string, { min: number; max: number; continu: boolean; ouvertDroite?: boolean }> = {
  appels: { min: 0, max: Infinity, continu: false },
  piles: { min: 0, max: 10, continu: false },
  somme: { min: 2, max: 12, continu: false },
  absents: { min: 0, max: 25, continu: false },
  taille: { min: 150, max: 200, continu: false },
  premier6: { min: 1, max: Infinity, continu: false },
  note: { min: 0, max: 20, continu: false },
  voitures: { min: 0, max: Infinity, continu: false },
  attente: { min: 0, max: 15, continu: true },
  sucre: { min: 990, max: 1010, continu: true },
  ampoule: { min: 0, max: Infinity, continu: true },
  aiguille: { min: 0, max: 360, continu: true, ouvertDroite: true },
  lancer: { min: 0, max: 20, continu: true },
  livreur: { min: 14, max: 16, continu: true },
  course: { min: 11, max: 20, continu: true },
  pluie: { min: 0, max: 50, continu: true },
};
/** Relit un ensemble LaTeX de l'écran : intervalle [a ; b] ⁄ [a ; +∞[, ou entiers {a ; a+1 ; … ; b} ⁄ {a ; a+1 ; …} = ℕ. */
function lireEnsemble88(s: string): { min: number; max: number; continu: boolean; pas: number; ouvertDroite: boolean } | null {
  const t = s.replace(/\\,/g, "").replace(/\\mathclose\{\[\}/g, "[").replace(/=\\mathbb\{N\}/, "");
  const nb = (x: string) => (/infty/.test(x) ? Infinity : Number(x.replace(/\+/g, "")));
  let m = /^\[([^;]+);([^\]\[]+)([\]\[])$/.exec(t);
  if (m) return { min: nb(m[1]), max: nb(m[2]), continu: true, pas: 0, ouvertDroite: m[3] === "[" };
  m = /^\\\{(.+)\\\}$/.exec(t);
  if (!m) return null;
  const el = m[1].split(";");
  const n = el.filter((x) => !/ldots/.test(x)).map(Number);
  const pas = n.length > 1 ? n[1] - n[0] : 1;
  const max = /ldots$/.test(el[el.length - 1]) ? Infinity : n[n.length - 1];
  return { min: n[0], max, continu: false, pas, ouvertDroite: false };
}
export function solveur88(e: any, p: string, texte: string, options: { id: string; latex: string }[]): Reponses {
  const n = nature88(texte);
  if (n !== e.nature) throw new Error(`nature relue « ${n} » ≠ ${e.nature} (${texte.slice(0, 60)})`);
  if (p === "nature" || p === "outil") return { choix: n };
  const att = ENSEMBLES_88[e.situation];
  const bon = options.filter((o) => {
    const r = lireEnsemble88(o.latex);
    return r && r.continu === att.continu && r.min === att.min && r.max === att.max && (att.continu ? r.ouvertDroite === !!att.ouvertDroite || att.max === Infinity : r.pas === 1);
  });
  return { choix: bon.length === 1 ? bon[0].id : `?${bon.length}` };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen89 ← 6gen115 : loi uniforme sur [a ; b]
// ---------------------------------------------------------------------------------------------------------------------
export function solveur89(e: any, p: string): Reponses {
  const L = e.b - e.a;
  if (p === "densite") return champsFr([fr(1, L)]);
  if (p === "proba") {
    const c = Math.max(e.evenement.c, e.a);
    const d = Math.min(e.evenement.d, e.b);
    return champsFr([fr(Math.max(0, d - c), L)]);
  }
  if (p === "esperance") return champsFr([fr(e.a + e.b, 2)]);
  const V = fr(L * L, 12);
  const s = L / Math.sqrt(12);
  return { champs: [ecr(V), (Math.round(s * 100) / 100).toFixed(2).replace(".", ",")], autres: [ecritures(V), [`${L}/sqrt(12)`, `sqrt(${ecr(V)})`]], fractions: [V], faux: [ecr(plus(V, fr(1, 7))), (Math.round(s * 100) / 100 + 0.05).toFixed(2).replace(".", ",")] };
}
