/**
 * `56gen129` — « Distances dans un cube » (5e (6h), « Orthogonalité dans l'espace », distances ; manuel : synthèse 6,
 * définitions de la distance d'un point à un plan, d'un point à une droite, entre deux droites gauches). Chantier
 * GÉNÉRATEURS du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) SITUER le pied de la perpendiculaire (point → plan, point → droite) ou la perpendiculaire commune
 *   (deux droites gauches) — c'est la définition de la distance ; (2) le JUSTIFIER (critère, triangle isocèle,
 *   équidistance) ; (3) CALCULER la longueur, le plus souvent par Pythagore dans un triangle rectangle bien choisi
 *   (diagonale de face a√2, diagonale du cube a√3).
 * - Pièges : (1) prendre un point « au milieu » (milieu, centre de face) qui n'est pas le pied ; prendre pour distance
 *   un segment oblique ; prendre une arête qui ne coupe qu'une des deux droites ; (3) oublier la racine carrée ; donner
 *   la longueur d'un autre segment de la figure (hypoténuse) ; donner une valeur approchée.
 * - Écrans : DEUX — le pied (ou la perpendiculaire commune) désigné en TOUCHANT la figure (décision du professeur du
 *   13/12/2026), puis la distance (valeur exacte, trois tentatives). La justification du pied est dans le corrigé.
 * - Aides : 1) la définition ; 2) posée pour l'instance (le triangle rectangle à utiliser, l'équidistance) — jamais la
 *   valeur.
 * - Vérification : pied = point nommé exact ; perpendiculaire commune = n'importe quels deux points nommés de cette
 *   droite ; distance : valeur exacte à 10⁻⁹ près (« 4√3/3 », « 4/√3 », « 4*sqrt(3)/3 »…), décimal proche = « valeur
 *   approchée » SANS tentative ; arête littérale a : expression en a comparée en deux valeurs (« a√6/3 », « a/√3 »…).
 * - Situations : treize gabarits (sommet → plan BDE, ACGE, ABGH ; sommet → diagonale du cube, diagonale de face, arête ;
 *   arête et arête, arête et diagonale de face, arête et diagonale du cube, deux diagonales de faces opposées, arête et
 *   diagonale de la face opposée), placés dans le cube par une des 48 symétries du cube (noms des sommets variés) ;
 *   arête a entière de 2 à 12 cm, ou a littérale (une fois sur quatre).
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Droite, Scene, V3 } from "../communOrthogonalite";
import { P, SOMMETS, add, creerScene, memePoint, mul, parmi, selonPoids, sub, v3 } from "../communOrthogonalite";
import { COULEURS, construireFigure } from "../communOrthogonalite/figure";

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

export type FamilleDC = "pointPlan" | "pointDroite" | "droites";

export const CATALOGUE_VARIANTES: { id: FamilleDC; label: string }[] = [
  { id: "pointPlan", label: "Distance d'un sommet à un plan" },
  { id: "pointDroite", label: "Distance d'un sommet à une droite" },
  { id: "droites", label: "Distance entre deux droites gauches" },
];

/** Définition d'un point en plus, par des sommets CANONIQUES (avant la symétrie). */
export type DefExtra =
  | { type: "milieu"; a: string; b: string }
  | { type: "centreFace"; face: string[] }
  | { type: "centreCube" }
  | { type: "centreTriangle"; t: [string, string, string] }
  | { type: "fraction"; a: string; b: string; num: number; den: number };

export interface Gabarit {
  id: string;
  famille: FamilleDC;
  /** Objet : un sommet et un plan, un sommet et une droite, ou deux droites (noms canoniques). */
  point?: string;
  plan?: string[];
  droite?: Droite;
  droite2?: Droite;
  extras: Record<string, DefExtra>;
  /** Réponse de l'écran 1 : nom du pied, ou deux points de la perpendiculaire commune. */
  pied?: string;
  perpendiculaire?: Droite;
  /** distance = a · k · √m ⁄ q. */
  k: number;
  m: number;
  q: number;
  /** Longueurs fausses fréquentes (coefficients de a) : [k, m, q, message]. */
  leurres: [number, number, number, string][];
}

export const GABARITS: Gabarit[] = [
  {
    id: "A-BDE",
    famille: "pointPlan",
    point: "A",
    plan: ["B", "D", "E"],
    extras: { K: { type: "centreTriangle", t: ["B", "D", "E"] }, M: { type: "milieu", a: "B", b: "E" }, O: { type: "centreFace", face: ["A", "B", "C", "D"] } },
    pied: "K",
    k: 1,
    m: 3,
    q: 3,
    leurres: [
      [1, 6, 3, "C'est la distance du centre du triangle à un sommet du triangle, pas celle du sommet au plan."],
      [1, 3, 1, "C'est la longueur de la diagonale du cube : le pied est au tiers de cette diagonale."],
    ],
  },
  {
    id: "G-BDE",
    famille: "pointPlan",
    point: "G",
    plan: ["B", "D", "E"],
    extras: { K: { type: "centreTriangle", t: ["B", "D", "E"] }, M: { type: "milieu", a: "B", b: "D" }, L: { type: "centreCube" } },
    pied: "K",
    k: 2,
    m: 3,
    q: 3,
    leurres: [
      [1, 3, 3, "C'est la distance de l'autre extrémité de la diagonale au plan."],
      [1, 3, 1, "C'est la longueur de toute la diagonale du cube."],
    ],
  },
  {
    id: "B-ACGE",
    famille: "pointPlan",
    point: "B",
    plan: ["A", "C", "G", "E"],
    extras: { O: { type: "centreFace", face: ["A", "B", "C", "D"] }, I: { type: "milieu", a: "A", b: "E" }, J: { type: "centreFace", face: ["A", "B", "F", "E"] } },
    pied: "O",
    k: 1,
    m: 2,
    q: 2,
    leurres: [[1, 2, 1, "C'est la longueur de toute la diagonale de la face : le pied est au milieu."]],
  },
  {
    id: "E-ABGH",
    famille: "pointPlan",
    point: "E",
    plan: ["A", "B", "G", "H"],
    extras: { I: { type: "centreFace", face: ["A", "D", "H", "E"] }, J: { type: "milieu", a: "A", b: "B" }, L: { type: "centreCube" } },
    pied: "I",
    k: 1,
    m: 2,
    q: 2,
    leurres: [[1, 2, 1, "C'est la longueur d'une diagonale de face entière."]],
  },
  {
    id: "A-BH",
    famille: "pointDroite",
    point: "A",
    droite: ["B", "H"],
    extras: { K: { type: "fraction", a: "B", b: "H", num: 1, den: 3 }, L: { type: "centreCube" }, M: { type: "fraction", a: "B", b: "H", num: 2, den: 3 } },
    pied: "K",
    k: 1,
    m: 6,
    q: 3,
    leurres: [
      [1, 3, 2, "C'est la distance de A au centre du cube : le centre n'est pas le pied de la perpendiculaire."],
      [1, 2, 1, "C'est la longueur de [AH], un côté du triangle rectangle, pas sa hauteur."],
    ],
  },
  {
    id: "E-BD",
    famille: "pointDroite",
    point: "E",
    droite: ["B", "D"],
    extras: { O: { type: "milieu", a: "B", b: "D" }, J: { type: "milieu", a: "A", b: "D" }, N: { type: "milieu", a: "A", b: "B" } },
    pied: "O",
    k: 1,
    m: 6,
    q: 2,
    leurres: [[1, 2, 1, "C'est la longueur de [EB], un côté du triangle : la distance est la hauteur issue de E."]],
  },
  {
    id: "A-BD",
    famille: "pointDroite",
    point: "A",
    droite: ["B", "D"],
    extras: { O: { type: "milieu", a: "B", b: "D" }, I: { type: "milieu", a: "A", b: "B" }, L: { type: "milieu", a: "A", b: "E" } },
    pied: "O",
    k: 1,
    m: 2,
    q: 2,
    leurres: [[1, 2, 1, "C'est la longueur de la diagonale entière : le pied est au milieu."]],
  },
  {
    id: "A-CG",
    famille: "pointDroite",
    point: "A",
    droite: ["C", "G"],
    extras: { J: { type: "milieu", a: "C", b: "G" }, O: { type: "centreFace", face: ["A", "B", "C", "D"] } },
    pied: "C",
    k: 1,
    m: 2,
    q: 1,
    leurres: [
      [1, 1, 1, "C'est une arête : le segment de A à la droite doit lui être perpendiculaire."],
      [1, 3, 1, "C'est la longueur de [AG], un segment oblique."],
    ],
  },
  {
    id: "AB-CG",
    famille: "droites",
    droite: ["A", "B"],
    droite2: ["C", "G"],
    extras: { J: { type: "milieu", a: "C", b: "G" }, O: { type: "centreFace", face: ["A", "B", "C", "D"] } },
    perpendiculaire: ["B", "C"],
    k: 1,
    m: 1,
    q: 1,
    leurres: [[1, 2, 1, "C'est la longueur de [AC], qui n'est pas perpendiculaire à (AB)."]],
  },
  {
    id: "AE-BD",
    famille: "droites",
    droite: ["A", "E"],
    droite2: ["B", "D"],
    extras: { O: { type: "milieu", a: "B", b: "D" }, I: { type: "milieu", a: "A", b: "E" }, N: { type: "milieu", a: "A", b: "B" } },
    perpendiculaire: ["A", "O"],
    k: 1,
    m: 2,
    q: 2,
    leurres: [[1, 1, 1, "C'est une arête, [AB] : elle ne coupe pas la droite BD perpendiculairement."]],
  },
  {
    id: "AE-BH",
    famille: "droites",
    droite: ["A", "E"],
    droite2: ["B", "H"],
    extras: { I: { type: "milieu", a: "A", b: "E" }, L: { type: "centreCube" }, O: { type: "centreFace", face: ["A", "B", "C", "D"] } },
    perpendiculaire: ["I", "L"],
    k: 1,
    m: 2,
    q: 2,
    leurres: [[1, 1, 1, "C'est une arête : ce segment n'est pas perpendiculaire aux deux droites."]],
  },
  {
    id: "BD-EG",
    famille: "droites",
    droite: ["B", "D"],
    droite2: ["E", "G"],
    extras: { O: { type: "centreFace", face: ["A", "B", "C", "D"] }, P: { type: "centreFace", face: ["E", "F", "G", "H"] }, L: { type: "centreCube" } },
    perpendiculaire: ["O", "P"],
    k: 1,
    m: 1,
    q: 1,
    leurres: [[1, 2, 1, "C'est une diagonale de face, oblique par rapport aux deux droites."]],
  },
  {
    id: "AB-CH",
    famille: "droites",
    droite: ["A", "B"],
    droite2: ["C", "H"],
    extras: { J: { type: "centreFace", face: ["D", "C", "G", "H"] }, I: { type: "milieu", a: "A", b: "B" } },
    perpendiculaire: ["B", "C"],
    k: 1,
    m: 1,
    q: 1,
    leurres: [[1, 2, 1, "C'est la longueur d'une diagonale de face, oblique."]],
  },
];

/* ------------------------------------------------------------------------------------------------
 * Symétries du cube : les noms des sommets changent, la situation reste la même.
 * ---------------------------------------------------------------------------------------------- */

const COTE = 6;
const CANON = creerScene([COTE, COTE, COTE]);

function symetrieAleatoire(): (p: V3) => V3 {
  const perm = melangerFY([0, 1, 2]);
  const signes = [0, 1, 2].map(() => (Math.random() < 0.5 ? 1 : -1));
  const c = COTE / 2;
  return (p) => {
    const q = [p.x - c, p.y - c, p.z - c];
    const r = perm.map((k, i) => signes[i] * q[k]);
    return v3(r[0] + c, r[1] + c, r[2] + c);
  };
}

function coordExtra(nom: (n: string) => string, d: DefExtra): V3 {
  const pt = (n: string) => P(CANON, nom(n));
  const moyenne = (ns: string[]) => mul(ns.map(pt).reduce((a, b) => add(a, b), v3(0, 0, 0)), 1 / ns.length);
  switch (d.type) {
    case "milieu":
      return moyenne([d.a, d.b]);
    case "centreFace":
      return moyenne(d.face);
    case "centreCube":
      return v3(COTE / 2, COTE / 2, COTE / 2);
    case "centreTriangle":
      return moyenne(d.t);
    case "fraction":
      return add(pt(d.a), mul(sub(pt(d.b), pt(d.a)), d.num / d.den));
  }
}

export interface ExerciceDC {
  famille: FamilleDC;
  gabarit: Gabarit;
  /** Nom réel d'un sommet canonique (les points en plus gardent leur nom). */
  nom: Record<string, string>;
  scene: Scene;
  /** Arête : un entier (cm), ou `null` pour l'arête littérale a. */
  arete: number | null;
  svg: string;
  touchable: FigureSommets;
  /** Exemple du champ de désignation (une mauvaise réponse lisible). */
  exempleDesignation: string;
}

export const nomReel = (e: ExerciceDC, n: string) => e.nom[n] ?? n;

function construire(famille: FamilleDC): ExerciceDC {
  const g = parmi(GABARITS.filter((x) => x.famille === famille));
  const f = symetrieAleatoire();
  const nom: Record<string, string> = {};
  for (const n of SOMMETS) {
    const cible = f(P(CANON, n));
    nom[n] = SOMMETS.find((m) => memePoint(P(CANON, m), cible))!;
  }
  const mapNom = (n: string) => nom[n] ?? n;
  const extras: Record<string, V3> = {};
  for (const [n, d] of Object.entries(g.extras)) extras[n] = coordExtra(mapNom, d);
  const scene = creerScene([COTE, COTE, COTE], extras);
  const arete = Math.random() < 0.25 ? null : parmi([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
  const plans = g.plan ? [{ pl: g.plan.map(mapNom), couleur: COULEURS.alpha, nom: "α" }] : [];
  const droites = [
    ...(g.droite ? [{ d: g.droite.map(mapNom) as Droite, couleur: COULEURS.d1, nom: g.famille === "droites" ? "d₁" : "d" }] : []),
    ...(g.droite2 ? [{ d: g.droite2.map(mapNom) as Droite, couleur: COULEURS.d2, nom: "d₂" }] : []),
  ];
  const { svg, touchable } = construireFigure(scene, { plans, droites });
  // Exemple de désignation : un point en plus qui n'est pas la réponse, ou une arête qui n'est pas la perpendiculaire.
  let exempleDesignation: string;
  if (g.pied) exempleDesignation = Object.keys(g.extras).find((n) => n !== g.pied) ?? "A";
  else {
    const p = g.perpendiculaire!.map(mapNom);
    const aretes: Droite[] = [];
    for (const a of SOMMETS) for (const b of SOMMETS) if (a < b && Math.abs(Math.hypot(...Object.values(sub(P(scene, a), P(scene, b)))) - COTE) < 1e-9) aretes.push([a, b]);
    const autre = aretes.find((d) => !(d.includes(p[0]) && d.includes(p[1])))!;
    exempleDesignation = autre.join("");
  }
  return { famille, gabarit: g, nom, scene, arete, svg, touchable, exempleDesignation };
}

export function construireAvecVarianteId(id: string): ExerciceDC {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointPlan") as FamilleDC);
}

/** Tirage libre : point → plan 35 %, point → droite 30 %, droites gauches 35 %. */
export function genererExerciceDC(): ExerciceDC {
  return construire(selonPoids<FamilleDC>(["pointPlan", "pointDroite", "droites"], [35, 30, 35]));
}

/** Valeur numérique de la distance (arête numérique) ou coefficient de a (arête littérale). */
export const coefficientDistance = (g: Gabarit) => (g.k * Math.sqrt(g.m)) / g.q;
export const valeurDistance = (e: ExerciceDC) => (e.arete ?? 1) * coefficientDistance(e.gabarit);
