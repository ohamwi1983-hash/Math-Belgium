/**
 * Couche A — point d'entrée du cinquante-huitième générateur, "Triangles liés (triangulation, côté
 * ou angle partagé)". Catalogue à UN SEUL axe (`famille`), comme gen57 ("Équations avec fonctions
 * de référence en contexte") — contrairement à gen55/gen56, le type de triangle pont
 * (rectangle/quelconque) et la grandeur demandée (côté/angle/aire) sont des propriétés FIXES de
 * chaque famille (voir `core/triangleLies.types.ts`), pas des tirages indépendants — la variante
 * (`cotePartage`/`anglePartage`) en découle directement, jamais un second axe de tirage.
 */
import type { ExerciceTriangleLies, FamilleTriangleLies } from "../../core/triangleLies.types";
import { construireTerrainRectangle } from "./familles/terrainRectangle";
import { construireTerrainQuelconque } from "./familles/terrainQuelconque";
import { construireHauteurInaccessible } from "./familles/hauteurInaccessible";
import { construireDistanceInaccessible } from "./familles/distanceInaccessible";
import { construireTerrainSportif } from "./familles/terrainSportif";
import { construireInclinaisonCable } from "./familles/inclinaisonCable";
import { construireHauteurArbre } from "./familles/hauteurArbre";
import { construireSectionFalaise } from "./familles/sectionFalaise";
import { construireNaviresConvergents } from "./familles/naviresConvergents";
import { construireRandonneursSommet } from "./familles/randonneursSommet";
import { construireAvionsConvergents } from "./familles/avionsConvergents";
import { randomInt } from "./aleatoire";

export interface EntreeCatalogueTriangleLies {
  id: FamilleTriangleLies;
  label: string;
}

export const CATALOGUE_FAMILLES: EntreeCatalogueTriangleLies[] = [
  { id: "terrainRectangle", label: "Aire d'un terrain en quadrilatère" },
  { id: "terrainQuelconque", label: "Côté d'un terrain en quadrilatère" },
  { id: "hauteurInaccessible", label: "Hauteur d'un objet inaccessible" },
  { id: "distanceInaccessible", label: "Distance entre deux points inaccessibles" },
  { id: "terrainSportif", label: "Aire d'un terrain sportif" },
  { id: "inclinaisonCable", label: "Longueur du câble d'une grue" },
  { id: "hauteurArbre", label: "Hauteur d'un arbre (avec un repère)" },
  { id: "sectionFalaise", label: "Aire d'une paroi rocheuse" },
  { id: "naviresConvergents", label: "Distance entre deux navires" },
  { id: "randonneursSommet", label: "Distance entre deux randonneurs" },
  { id: "avionsConvergents", label: "Aire entre deux avions et un aéroport" },
];

const CONSTRUCTEURS: Record<FamilleTriangleLies, () => ExerciceTriangleLies> = {
  terrainRectangle: construireTerrainRectangle,
  terrainQuelconque: construireTerrainQuelconque,
  hauteurInaccessible: construireHauteurInaccessible,
  distanceInaccessible: construireDistanceInaccessible,
  terrainSportif: construireTerrainSportif,
  inclinaisonCable: construireInclinaisonCable,
  hauteurArbre: construireHauteurArbre,
  sectionFalaise: construireSectionFalaise,
  naviresConvergents: construireNaviresConvergents,
  randonneursSommet: construireRandonneursSommet,
  avionsConvergents: construireAvionsConvergents,
};

export function construireAvecFamilleId(familleId: FamilleTriangleLies): ExerciceTriangleLies {
  return CONSTRUCTEURS[familleId]();
}

export function genererExerciceTriangleLies(): ExerciceTriangleLies {
  const entree = CATALOGUE_FAMILLES[randomInt(0, CATALOGUE_FAMILLES.length - 1)]!;
  return construireAvecFamilleId(entree.id);
}
