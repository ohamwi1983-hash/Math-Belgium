/**
 * `56gen126` — « Deux droites de l'espace : positions et orthogonalité » (5e (6h), « Orthogonalité dans l'espace »,
 * droites orthogonales ; manuel : exploration 1, exercice 1). Chantier GÉNÉRATEURS du 13/12/2026.
 *
 * DÉCOMPOSITION (méthode du brief, avant le code)
 * - Raisonnement de l'élève : (1) reconnaître la position des deux droites — un point commun (sécantes), même
 *   direction (parallèles) ou ni l'un ni l'autre (gauches : aucun plan ne les contient) ; (2) juger l'angle : par un
 *   point de l'une, la parallèle à l'autre fait-elle un angle droit ? ; (3) nommer : « perpendiculaires » = orthogonales
 *   ET sécantes, « orthogonales non perpendiculaires » = orthogonales et gauches.
 * - Pièges, rattachés à leur étape : (1) deux droites gauches qui SEMBLENT se croiser sur le dessin en perspective
 *   (dites sécantes) ; prendre « pas de point commun » pour « parallèles » ; (2)–(3) croire que des droites gauches ne
 *   peuvent pas être orthogonales ; dire « perpendiculaires » pour deux droites gauches orthogonales ; croire que deux
 *   diagonales de faces sont toujours perpendiculaires (seulement dans une face carrée) ; une diagonale du solide
 *   orthogonale à une diagonale de face (seulement dans le cube, ou pour une face carrée).
 * - Écrans : DEUX (les erreurs de (1) — lecture de la figure, coplanarité — et de (2)–(3) — angle et vocabulaire —
 *   sont de nature différente ; (2) et (3) sont réunis dans le choix à trois options de l'exploration 1 c du manuel :
 *   « perpendiculaires », « orthogonales, pas perpendiculaires », « ni l'un ni l'autre »). Un choix fermé par écran :
 *   une tentative, message ciblé avec la réponse.
 * - Aides : 1) la définition (positions ; orthogonales / perpendiculaires) ; 2) une piste posée pour l'instance (un
 *   plan qui contient d₁ ; la parallèle à mener, le triangle ou le plan à regarder) — jamais la réponse.
 * - Vérification : coordonnées internes exactes (produit vectoriel pour le parallélisme, produit mixte pour la
 *   coplanarité, produit scalaire pour l'orthogonalité) ; corrigé « comme au tableau » sans coordonnées
 *   (`communOrthogonalite/justifications.ts`).
 * - Variantes : `aretes` (arêtes et diagonales de faces), `diagonaleSolide` (au moins une diagonale du solide) ;
 *   catégorie tirée D'ABORD (perpendiculaires 20 %, sécantes non perpendiculaires 15 %, parallèles 10 %, gauches
 *   orthogonales 30 %, gauches non orthogonales 25 %), cube ou parallélépipède à parts égales.
 */
import type { Droite, Position, Scene } from "../communOrthogonalite";
import { droitesDesSommets, orthogonales, parmi, position, sceneAleatoire, selonPoids, typeDroite } from "../communOrthogonalite";
import { COULEURS, construireFigure } from "../communOrthogonalite/figure";

export type VariantePD = "aretes" | "diagonaleSolide";

export const CATALOGUE_VARIANTES: { id: VariantePD; label: string }[] = [
  { id: "aretes", label: "Arêtes et diagonales de faces" },
  { id: "diagonaleSolide", label: "Avec une diagonale du solide" },
];

export type Qualification = "perpendiculaires" | "orthogonales" | "ni";
export type Categorie = "perpendiculaires" | "secantes" | "paralleles" | "gauchesOrtho" | "gauches";

export interface ExercicePD {
  variante: VariantePD;
  scene: Scene;
  d1: Droite;
  d2: Droite;
  pos: Exclude<Position, "confondues">;
  ortho: boolean;
  qualif: Qualification;
  categorie: Categorie;
  svg: string;
}

export function categorieDe(pos: Position, ortho: boolean): Categorie {
  if (pos === "secantes") return ortho ? "perpendiculaires" : "secantes";
  if (pos === "paralleles") return "paralleles";
  return ortho ? "gauchesOrtho" : "gauches";
}

const CATEGORIES: Categorie[] = ["perpendiculaires", "secantes", "paralleles", "gauchesOrtho", "gauches"];
const POIDS = [20, 15, 10, 30, 25];

function convient(v: VariantePD, s: Scene, a: Droite, b: Droite): boolean {
  const ts = [typeDroite(s, a), typeDroite(s, b)];
  if (v === "aretes") return !ts.includes("diagSolide");
  return ts.includes("diagSolide");
}

function construire(variante: VariantePD): ExercicePD {
  for (let essai = 0; essai < 50; essai++) {
    const scene = sceneAleatoire(Math.random() < 0.5);
    const cible = selonPoids(CATEGORIES, POIDS);
    const toutes = droitesDesSommets();
    const paires: [Droite, Droite][] = [];
    for (let i = 0; i < toutes.length; i++)
      for (let j = i + 1; j < toutes.length; j++) {
        const a = toutes[i];
        const b = toutes[j];
        if (!convient(variante, scene, a, b)) continue;
        const pos = position(scene, a, b);
        if (pos === "confondues") continue;
        if (categorieDe(pos, orthogonales(scene, a, b)) !== cible) continue;
        paires.push([a, b]);
      }
    if (paires.length === 0) continue;
    const [p, q] = parmi(paires);
    const [d1, d2] = Math.random() < 0.5 ? [p, q] : [q, p];
    const pos = position(scene, d1, d2) as Exclude<Position, "confondues">;
    const ortho = orthogonales(scene, d1, d2);
    const qualif: Qualification = !ortho ? "ni" : pos === "secantes" ? "perpendiculaires" : "orthogonales";
    const { svg } = construireFigure(scene, {
      droites: [
        { d: d1, couleur: COULEURS.d1, nom: "d₁" },
        { d: d2, couleur: COULEURS.d2, nom: "d₂" },
      ],
      extras: [],
    });
    return { variante, scene, d1, d2, pos, ortho, qualif, categorie: cible, svg };
  }
  throw new Error("56gen126 : tirage impossible");
}

export function construireAvecVarianteId(id: string): ExercicePD {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "aretes") as VariantePD);
}

/** Tirage libre : 55 % arêtes et diagonales de faces, 45 % avec une diagonale du solide. */
export function genererExercicePD(): ExercicePD {
  return construire(Math.random() < 0.55 ? "aretes" : "diagonaleSolide");
}
