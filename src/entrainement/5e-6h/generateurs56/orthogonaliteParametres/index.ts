/**
 * `56gen148` — « Vecteurs orthogonaux et paramètres » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : exploration 9, synthèse 8 (10.18, 10.19), exercices 8, 19, 20 b). Chantier GÉNÉRATEURS B du 13/12/2026.
 * RECOPIE EN 3D de gen25 (4e « Orthogonalité et théorème de Pythagore généralisé », `4e/generateurs/orthogonalite`) :
 * mêmes familles (test, paramètre, triangle), vecteurs à trois composantes, et le critère porte désormais son nom — le
 * produit scalaire — ; famille ajoutée : paramètre au second degré (ex. 19 b 2, 19 e).
 *
 * DÉCOMPOSITION
 * - Raisonnement : u⃗ ⊥ v⃗ ⇔ u⃗ • v⃗ = 0 ⇔ x·x′ + y·y′ + z·z′ = 0. (1) Calculer le produit scalaire (nombre, ou
 *   expression en k) ; (2) conclure (= 0 ?) ou résoudre l'équation u⃗ • v⃗ = 0 (premier ou second degré) ; triangle :
 *   un angle droit en X ⇔ les deux vecteurs qui partent de X ont un produit scalaire nul.
 * - Pièges : oublier la troisième composante ; confondre orthogonaux et colinéaires (proportionnalité des composantes) ;
 *   au second degré, oublier une solution ou en inventer une quand Δ < 0 ; triangle : vecteurs qui ne partent pas du
 *   même sommet ; développer (k − 3)(2k) faux.
 * - Écrans : `test` : u⃗ • v⃗, puis verdict (choix, une tentative) ; `parametre1` : u⃗ • v⃗ en fonction de k
 *   (expression, aperçu), puis k ; `parametre2` : u⃗ • v⃗ en fonction de k, puis les valeurs de k (« Aucune valeur /
 *   Au moins une valeur », un champ par valeur, comme `EtapeZeros`) ; `triangle` : les trois produits scalaires (un
 *   champ par sommet), puis le verdict (rectangle en A, en B, en C, ou pas rectangle).
 * - Aides : 1) le critère ; 2) posée pour l'instance (produits à écrire, équation à résoudre, vecteurs qui partent du
 *   sommet) — jamais la valeur.
 * - Vérification : nombres exacts ; expression comparée en trois valeurs de k (toute forme acceptée) ; valeurs de k :
 *   ensemble exact (ordre libre, doublon refusé).
 * - Situations : composantes de −5 à 5 ; verdicts tirés AVANT les nombres (orthogonaux ½ ; triangle rectangle ½, en un
 *   sommet tiré au tiers) ; `parametre1` : k (ou m) en une ou deux composantes, ou dans un point (ex. 20 b) ; solution
 *   entière ou fraction de dénominateur ≤ 4 ; `parametre2` : deux solutions entières (55 %), une double (15 %), aucune
 *   (30 %).
 */
import type { Vec } from "../communProduitScalaire";
import { entier, entierNonNul, moins, parmi, scal, selonPoids, vec } from "../communProduitScalaire";

/** Mélange de Fisher–Yates : toujours le même nombre de tirages, donc le même exercice pour un `?code=` dans tous les
 *  navigateurs (`sort(() => Math.random() − 0,5)` en consommait un nombre propre au moteur JavaScript). */
function melangerFY<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

export type FamilleOP = "test" | "parametre1" | "parametre2" | "triangle";

export const CATALOGUE_VARIANTES: { id: FamilleOP; label: string }[] = [
  { id: "test", label: "Orthogonaux ou non ?" },
  { id: "parametre1", label: "Paramètre : équation du premier degré" },
  { id: "parametre2", label: "Paramètre : équation du second degré" },
  { id: "triangle", label: "Triangle rectangle dans l'espace ?" },
];

/** Composante écrite en fonction du paramètre : a·k² + b·k + c (coefficients). */
export type Poly = number[];

export interface ExerciceOP {
  famille: FamilleOP;
  /** Composantes numériques (test) ; vecteurs avec paramètre : chaque composante est un polynôme en la lettre. */
  u: Poly[];
  v: Poly[];
  lettre: "k" | "m";
  /** u⃗ • v⃗ en polynôme de la lettre (degré 0 pour `test`). */
  produit: Poly;
  /** Solutions (paramètre) : valeurs exactes (numérateur ⁄ dénominateur), dans l'ordre croissant. */
  solutions: [number, number][];
  /** `parametre1` « points » : A, B (avec la lettre dans une coordonnée), C, D. */
  points: { A: Poly[]; B: Poly[]; C: Vec; D: Vec } | null;
  /** Triangle : sommets et sommet de l'angle droit (`null` : pas rectangle). */
  triangle: Record<"A" | "B" | "C", Vec> | null;
  droit: "A" | "B" | "C" | null;
  /** Noms des vecteurs (« u », « v » ou « AB », « CD »). */
  noms: [string, string];
}

export const cst = (x: number): Poly => [x];
export const polyPlus = (a: Poly, b: Poly): Poly => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0));
export const polyFois = (a: Poly, b: Poly): Poly => {
  const r = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)));
  return r;
};
export const produitPoly = (u: Poly[], v: Poly[]): Poly => {
  let r: Poly = [0];
  for (let i = 0; i < u.length; i++) r = polyPlus(r, polyFois(u[i], v[i]));
  while (r.length > 1 && r[r.length - 1] === 0) r.pop();
  return r;
};
const vp = (w: Vec): Poly[] => [cst(w.x), cst(w.y), cst(w.z)];
const croix = (a: Vec, b: Vec): Vec => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
const nonNuls = (w: Vec) => [w.x, w.y, w.z].filter((c) => c !== 0).length;
const petit = (w: Vec, m: number) => Math.max(Math.abs(w.x), Math.abs(w.y), Math.abs(w.z)) <= m;

/** Vecteur entier non nul orthogonal à u, composantes ≤ m, au moins deux non nulles. */
function orthogonalA(u: Vec, m = 8): Vec {
  for (;;) {
    const w = vec(entier(-3, 3), entier(-3, 3), entier(-3, 3));
    let v = croix(u, w);
    const g = pgcd(pgcd(v.x, v.y), v.z);
    if (g === 0) continue;
    v = vec(v.x / g, v.y / g, v.z / g);
    if (Math.random() < 0.5) v = vec(-v.x, -v.y, -v.z);
    if (petit(v, m) && nonNuls(v) >= 2) return v;
  }
}
const aleatoire = (m = 5) => {
  for (;;) {
    const w = vec(entier(-m, m), entier(-m, m), entier(-m, m));
    if (nonNuls(w) >= 2) return w;
  }
};

const vide = { lettre: "k" as const, solutions: [] as [number, number][], points: null, triangle: null, droit: null };

function construireTest(): ExerciceOP {
  const ortho = Math.random() < 0.5;
  for (;;) {
    const u = aleatoire();
    const v = ortho ? orthogonalA(u) : aleatoire();
    const p = scal(u, v);
    if (!ortho && (p === 0 || Math.abs(p) > 6)) continue;
    // Jamais colinéaires (le piège « proportionnelles » reste un piège, pas une coïncidence).
    if (nonNuls(croix(u, v)) === 0) continue;
    return { famille: "test", u: vp(u), v: vp(v), produit: [p], noms: ["u", "v"], ...vide };
  }
}

function solution1(produit: Poly): [number, number] | null {
  const [b, a] = [produit[0] ?? 0, produit[1] ?? 0];
  if (a === 0 || produit.length > 2) return null;
  let num = -b;
  let den = a;
  if (den < 0) [num, den] = [-num, -den];
  const g = pgcd(num, den) || 1;
  num /= g;
  den /= g;
  if (den > 4 || Math.abs(num / den) > 12 || num === 0) return null;
  return [num, den];
}

function construireParametre1(): ExerciceOP {
  const lettre = Math.random() < 0.3 ? "m" : "k";
  for (;;) {
    if (Math.random() < 0.3) {
      // Ex. 20 b : la lettre dans une coordonnée d'un point ; AB⃗ ⊥ CD⃗.
      const A = vec(entier(-4, 4), entier(-4, 4), entier(-4, 4));
      const B = vec(entier(-4, 4), entier(-4, 4), entier(-4, 4));
      const C = vec(entier(-4, 4), entier(-4, 4), entier(-4, 4));
      const D = vec(entier(-4, 4), entier(-4, 4), entier(-4, 4));
      const i = entier(0, 2);
      const Bp: Poly[] = [cst(B.x), cst(B.y), cst(B.z)];
      Bp[i] = [0, 1];
      const Ap = vp(A);
      const ab = Ap.map((a, j) => polyPlus(Bp[j], a.map((c) => -c)));
      const cd = moins(D, C);
      if (nonNuls(cd) < 2) continue;
      const produit = produitPoly(ab, vp(cd));
      const s = solution1(produit);
      if (!s) continue;
      return { famille: "parametre1", u: ab, v: vp(cd), lettre, produit, solutions: [s], points: { A: Ap, B: Bp, C, D }, triangle: null, droit: null, noms: ["AB", "CD"] };
    }
    const u = aleatoire();
    const v: Poly[] = vp(aleatoire());
    const nb = Math.random() < 0.5 ? 1 : 2;
    const pos = melangerFY([0, 1, 2]).slice(0, nb);
    for (const i of pos) v[i] = [entier(-4, 4), entierNonNul(-3, 3)];
    const uP = vp(u);
    const [U, V] = Math.random() < 0.5 ? [uP, v] : [v, uP];
    const produit = produitPoly(U, V);
    const s = solution1(produit);
    if (!s) continue;
    return { famille: "parametre1", u: U, v: V, lettre, produit, solutions: [s], points: null, triangle: null, droit: null, noms: ["u", "v"] };
  }
}

function construireParametre2(): ExerciceOP {
  const issue = selonPoids(["deux", "double", "aucune"], [55, 15, 30]);
  for (;;) {
    // u = (k ; p ; q), v = (a·k + b ; c ; d) : u • v = a k² + b k + (p c + q d).
    const a = entierNonNul(-3, 3);
    let r1 = entierNonNul(-5, 5);
    let r2 = issue === "double" ? r1 : entierNonNul(-5, 5);
    if (issue === "deux" && r1 === r2) continue;
    let b: number;
    let c0: number;
    if (issue === "aucune") {
      b = entier(-6, 6);
      c0 = entier(-12, 12);
      if (b * b - 4 * a * c0 >= 0) continue;
    } else {
      b = -a * (r1 + r2);
      c0 = a * r1 * r2;
    }
    if (Math.abs(b) > 12 || Math.abs(c0) > 30) continue;
    // p c + q d = c0, petits entiers non nuls.
    const p = entierNonNul(-5, 5);
    const c = entierNonNul(-5, 5);
    const reste = c0 - p * c;
    const q = parmi([1, -1, 2, -2, 3, -3].filter((x) => reste % x === 0));
    const d = reste / q;
    if (Math.abs(d) > 9 || d === 0) continue;
    const u: Poly[] = [[0, 1], cst(p), cst(q)];
    const v: Poly[] = [[b, a], cst(c), cst(d)];
    // La lettre peut aussi être dans une autre composante : on permute les rangs.
    const perm = melangerFY([0, 1, 2]);
    const U = perm.map((i) => u[i]);
    const V = perm.map((i) => v[i]);
    const produit = produitPoly(U, V);
    if (issue !== "aucune") {
      [r1, r2] = [Math.min(r1, r2), Math.max(r1, r2)];
    }
    const solutions: [number, number][] = issue === "aucune" ? [] : issue === "double" ? [[r1, 1]] : [
      [r1, 1],
      [r2, 1],
    ];
    return { famille: "parametre2", u: U, v: V, lettre: "k", produit, solutions, points: null, triangle: null, droit: null, noms: ["u", "v"] };
  }
}

function construireTriangle(): ExerciceOP {
  const droit = Math.random() < 0.5 ? parmi(["A", "B", "C"] as const) : null;
  for (;;) {
    const S = vec(entier(-4, 4), entier(-4, 4), entier(-4, 4));
    const w1 = aleatoire(4);
    const w2 = droit ? orthogonalA(w1, 5) : aleatoire(4);
    const P1 = vec(S.x + w1.x, S.y + w1.y, S.z + w1.z);
    const P2 = vec(S.x + w2.x, S.y + w2.y, S.z + w2.z);
    if (nonNuls(croix(w1, w2)) === 0) continue;
    const ordre = droit ?? "A";
    const autres = (["A", "B", "C"] as const).filter((n) => n !== ordre);
    const T = { [ordre]: S, [autres[0]]: P1, [autres[1]]: P2 } as Record<"A" | "B" | "C", Vec>;
    const produits = (["A", "B", "C"] as const).map((n) => {
      const [x, y] = (["A", "B", "C"] as const).filter((m) => m !== n);
      return scal(moins(T[x], T[n]), moins(T[y], T[n]));
    });
    const zeros = produits.filter((p) => p === 0).length;
    if (zeros !== (droit ? 1 : 0)) continue;
    if ([...Object.values(T)].some((p) => !petit(p, 9))) continue;
    return { famille: "triangle", u: [], v: [], produit: [0], noms: ["AB", "AC"], lettre: "k", solutions: [], points: null, triangle: T, droit };
  }
}

export function construireAvecVarianteId(id: string): ExerciceOP {
  const f = (CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "test") as FamilleOP;
  return f === "test" ? construireTest() : f === "parametre1" ? construireParametre1() : f === "parametre2" ? construireParametre2() : construireTriangle();
}

/** Tirage libre : test 25 %, paramètre 1er degré 30 %, 2e degré 20 %, triangle 25 %. */
export function genererExerciceOP(): ExerciceOP {
  return construireAvecVarianteId(selonPoids<FamilleOP>(["test", "parametre1", "parametre2", "triangle"], [25, 30, 20, 25]));
}

/** Produits scalaires aux trois sommets du triangle (ordre A, B, C). */
export function produitsTriangle(e: ExerciceOP): number[] {
  const T = e.triangle!;
  return (["A", "B", "C"] as const).map((n) => {
    const [x, y] = (["A", "B", "C"] as const).filter((m) => m !== n);
    return scal(moins(T[x], T[n]), moins(T[y], T[n]));
  });
}
