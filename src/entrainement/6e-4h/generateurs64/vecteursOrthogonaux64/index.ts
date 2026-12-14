/**
 * `64gen40` — « Vecteurs orthogonaux et paramètres » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B
 * du 14/12/2026). COPIE SÉPARÉE de `56gen148` (5e (6h)) réduite au manuel 4h : synthèse 6 (3.11 définition, 3.12
 * critère démontré par Pythagore : u⃗ ⊥ v⃗ ⇔ x_u x_v + y_u y_v + z_u z_v = 0), exercices 9 a (justifier que deux vecteurs
 * sont orthogonaux), 10 b (valeur de m pour que AB⃗ et CD⃗ soient orthogonaux, m dans une coordonnée de B), 13 b (angle
 * droit d'un quadrilatère de l'espace).
 * - Le manuel 4h ne prononce JAMAIS « produit scalaire » : tous les textes de la copie disent « somme des produits des
 *   composantes » et écrivent x_u x_v + y_u y_v + z_u z_v (aucune notation u⃗ • v⃗).
 * - Gardées : `test`, `parametre1` (paramètre dans une composante ou dans un point), `triangle` (angle droit en un sommet).
 * - Retirée : `parametre2` (équation du second degré en k) — aucun exercice du manuel 4h.
 * - Non couvert : ex. 9 b (deux inconnues a et b, w⃗ orthogonal à u⃗ ET à v⃗ : un système) — pas de famille 6h équivalente.
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : u⃗ ⊥ v⃗ ⇔ x_u x_v + y_u y_v + z_u z_v = 0. (1) Calculer cette somme (nombre, ou expression en k) ;
 *   (2) conclure (= 0 ?) ou résoudre l'équation « somme = 0 » (premier degré) ; triangle : un angle droit en X ⇔ les deux
 *   vecteurs qui partent de X ont une somme des produits des composantes nulle.
 * - Pièges : oublier la troisième composante ; confondre orthogonaux et colinéaires (proportionnalité des composantes) ;
 *   triangle : vecteurs qui ne partent pas du même sommet ; signe en isolant k.
 * - Écrans : `test` : la somme, puis verdict (choix, une tentative) ; `parametre1` : la somme en fonction de k
 *   (expression, aperçu), puis k ; `triangle` : les trois sommes S_A, S_B, S_C (un champ par sommet), puis le verdict
 *   (rectangle en A, en B, en C, ou pas rectangle).
 * - Aides : 1) le critère ; 2) posée pour l'instance (produits à écrire, équation à résoudre, vecteurs qui partent du
 *   sommet) — jamais la valeur.
 * - Vérification : nombres exacts ; expression comparée en trois valeurs de k (toute forme acceptée).
 * - Situations : composantes de −5 à 5 ; verdicts tirés AVANT les nombres (orthogonaux ½ ; triangle rectangle ½, en un
 *   sommet tiré au tiers) ; `parametre1` : k (ou m) en une ou deux composantes, ou dans un point (ex. 10 b) ; solution
 *   entière ou fraction de dénominateur ≤ 4.
 */
import type { Vec } from "../../../5e-6h/generateurs56/communProduitScalaire";
import { entier, entierNonNul, moins, parmi, scal, selonPoids, vec } from "../../../5e-6h/generateurs56/communProduitScalaire";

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

export type FamilleOP = "test" | "parametre1" | "triangle";

export const CATALOGUE_VARIANTES: { id: FamilleOP; label: string }[] = [
  { id: "test", label: "Orthogonaux ou non ?" },
  { id: "parametre1", label: "Paramètre pour que deux vecteurs soient orthogonaux" },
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
  /** x_u x_v + y_u y_v + z_u z_v en polynôme de la lettre (degré 0 pour `test`). */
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
  return f === "test" ? construireTest() : f === "parametre1" ? construireParametre1() : construireTriangle();
}

/** Tirage libre : test 35 %, paramètre 35 %, triangle 30 %. */
export function genererExerciceOP(): ExerciceOP {
  return construireAvecVarianteId(selonPoids<FamilleOP>(["test", "parametre1", "triangle"], [35, 35, 30]));
}

/** Sommes des produits des composantes aux trois sommets du triangle (ordre A, B, C). */
export function produitsTriangle(e: ExerciceOP): number[] {
  const T = e.triangle!;
  return (["A", "B", "C"] as const).map((n) => {
    const [x, y] = (["A", "B", "C"] as const).filter((m) => m !== n);
    return scal(moins(T[x], T[n]), moins(T[y], T[n]));
  });
}
