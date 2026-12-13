/**
 * `56gen144` — « Produit scalaire par projection (quadrillage) » (5e (6h), « Géométrie vectorielle du plan et de
 * l'espace » ; manuel : synthèse 5 (10.12), exercice 16 c, fig. 25 à 27). Chantier GÉNÉRATEURS B du 13/12/2026. NOUVEAU.
 *
 * DÉCOMPOSITION
 * - Raisonnement : un des deux vecteurs suit une ligne du quadrillage (le vecteur « de référence »), l'autre est
 *   oblique. AB⃗ • CD⃗ = AB⃗ • C′D′⃗, où C′ et D′ sont les projetés orthogonaux de C et D sur la droite de référence
 *   (10.12, avec la symétrie u⃗ • v⃗ = v⃗ • u⃗ quand c'est AB⃗ qui est oblique). (1) Projeter l'oblique : sa projection
 *   se LIT sur le quadrillage (nombre de carreaux) ; (2) comparer les SENS ; (3) produit = ± produit des longueurs.
 * - Pièges : projeter le vecteur de référence au lieu de l'oblique ; prendre la longueur de l'oblique (une racine) au
 *   lieu de sa projection ; lire l'autre composante (celle qui est perpendiculaire) ; oublier le signe « − » quand les
 *   sens sont contraires.
 * - Écrans : TROIS — longueur de la projection (entier, trois tentatives), sens (choix : même sens ⁄ sens contraires,
 *   une tentative), produit scalaire (entier, trois tentatives).
 * - Aides : 1) la propriété 10.12 ; 2) posée pour l'instance (quels points projeter, sur quelle droite) — jamais le
 *   nombre de carreaux ni le signe.
 * - Vérification : entiers exacts (« 12 », « −12 », « 12,0 ») ; messages ciblés : longueur de l'oblique, autre
 *   composante, signe, produit des longueurs sans projeter.
 * - Situations : référence horizontale (`horizontal`) ou verticale (`vertical`), longueur 2 à 7 ; oblique de
 *   composantes non nulles (|·| ≤ 5), jamais perpendiculaire (produit nul : la configuration ne se rencontre pas) ;
 *   la référence est AB⃗ ou CD⃗ (une fois sur deux) ; quatre points distincts, à au moins deux carreaux les uns des
 *   autres, dans un quadrillage de 10 × 8 carreaux.
 */
import type { Vec } from "../communProduitScalaire";
import { entier, entierNonNul, selonPoids, vec } from "../communProduitScalaire";
import { COUL, figureQuadrillage } from "../communProduitScalaire/figures";

export type FamillePP = "horizontal" | "vertical";

export const CATALOGUE_VARIANTES: { id: FamillePP; label: string }[] = [
  { id: "horizontal", label: "Un vecteur horizontal" },
  { id: "vertical", label: "Un vecteur vertical" },
];

export interface ExercicePP {
  famille: FamillePP;
  /** Points A, B, C, D (coordonnées entières du quadrillage, y vers le haut). */
  points: Record<"A" | "B" | "C" | "D", Vec>;
  /** Vecteur de référence (sur une ligne du quadrillage) : « AB » ou « CD ». */
  reference: "AB" | "CD";
  /** Longueur du vecteur de référence. */
  lRef: number;
  /** Longueur (positive) de la projection de l'oblique sur la droite de référence. */
  lProj: number;
  memeSens: boolean;
  produit: number;
  svg: string;
}

export const XMAX = 10;
export const YMAX = 8;

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

function construire(famille: FamillePP): ExercicePP {
  for (;;) {
    const lRef = entier(2, 7);
    const s = Math.random() < 0.5 ? 1 : -1;
    const ref: Vec = famille === "horizontal" ? vec(s * lRef, 0) : vec(0, s * lRef);
    const obl: Vec = vec(entierNonNul(-5, 5), entierNonNul(-5, 5));
    const P = vec(entier(0, XMAX), entier(0, YMAX));
    const Q = vec(P.x + ref.x, P.y + ref.y);
    const R = vec(entier(0, XMAX), entier(0, YMAX));
    const T = vec(R.x + obl.x, R.y + obl.y);
    const tous = [P, Q, R, T];
    if (tous.some((p) => p.x < 0 || p.x > XMAX || p.y < 0 || p.y > YMAX)) continue;
    if (tous.some((p, i) => tous.some((q, j) => j > i && dist(p, q) < 2))) continue;
    const reference: "AB" | "CD" = Math.random() < 0.5 ? "AB" : "CD";
    const points = reference === "AB" ? { A: P, B: Q, C: R, D: T } : { A: R, B: T, C: P, D: Q };
    const comp = famille === "horizontal" ? obl.x : obl.y;
    const dirRef = famille === "horizontal" ? ref.x : ref.y;
    const memeSens = comp * dirRef > 0;
    const lProj = Math.abs(comp);
    const produit = (memeSens ? 1 : -1) * lRef * lProj;
    const svg = figureQuadrillage({
      points,
      vecteurs: [
        { de: "A", vers: "B", couleur: COUL.u },
        { de: "C", vers: "D", couleur: COUL.v },
      ],
      xmin: 0,
      xmax: XMAX,
      ymin: 0,
      ymax: YMAX,
    });
    return { famille, points, reference, lRef, lProj, memeSens, produit, svg };
  }
}

export function construireAvecVarianteId(id: string): ExercicePP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "horizontal") as FamillePP);
}

export function genererExercicePP(): ExercicePP {
  return construire(selonPoids<FamillePP>(["horizontal", "vertical"], [50, 50]));
}

/** Noms : vecteur de référence, vecteur oblique, et ses extrémités projetées (« C′ », « D′ »). */
export function noms(e: ExercicePP) {
  const ref = e.reference;
  const obl = ref === "AB" ? "CD" : "AB";
  return { ref, obl, p1: `${obl[0]}′`, p2: `${obl[1]}′` };
}

/** Projetés des extrémités de l'oblique sur la droite de référence. */
export function projetes(e: ExercicePP): [Vec, Vec] {
  const { ref, obl } = noms(e);
  const r0 = e.points[ref[0] as "A"];
  const proj = (p: Vec) => (e.famille === "horizontal" ? vec(p.x, r0.y) : vec(r0.x, p.y));
  return [proj(e.points[obl[0] as "A"]), proj(e.points[obl[1] as "A"])];
}

/** Figure du corrigé : les projetés et les traits de projection en pointillé. */
export function figureCorrige(e: ExercicePP): string {
  const { obl, p1, p2 } = noms(e);
  const [a, b] = projetes(e);
  return figureQuadrillage({
    points: { ...e.points, [p1]: a, [p2]: b },
    vecteurs: [
      { de: "A", vers: "B", couleur: COUL.u },
      { de: "C", vers: "D", couleur: COUL.v },
      { de: p1, vers: p2, couleur: COUL.ok },
    ],
    pointilles: [
      { de: obl[0], vers: p1 },
      { de: obl[1], vers: p2 },
    ],
    xmin: 0,
    xmax: XMAX,
    ymin: 0,
    ymax: YMAX,
  });
}
