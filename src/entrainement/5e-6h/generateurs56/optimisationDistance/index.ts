// Copie 5e (6h) de `5e-4h/generateurs5e/optimisationDistance/index.ts` (56gen97 ← 5gen71, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceOptimisationDistance, VarianteOptimisationDistance } from "./core/optimisationDistance";

/** Copie 5e (6h) : identifiant de catalogue AJOUTÉ (« station », instance de la famille `cable` avec `d.station = 1`). */
export type IdCatalogueOptimisationDistance = VarianteOptimisationDistance | "station";
import { TRIPLETS, VITESSES } from "./core/optimisationDistance";

/**
 * Couche A — générateur de `5gen71` « Optimisation : distance et temps minimaux ». `Math.random()`
 * seul (le `?code=` rejoue le tirage). Le verdict « optimum à la borne » (pointRacine, sauveteur)
 * est tiré AVANT les nombres (`PROBA_BORNE`), pour que sa fréquence ne dépende pas des rejets.
 */

export const PROBA_BORNE = 0.25;

function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)]!;
}
const entier = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

function donnees(v: VarianteOptimisationDistance): Record<string, number> {
  switch (v) {
    case "pointRacine": {
      const dehors = Math.random() < PROBA_BORNE;
      const k = parmi([1, 2, 4, 6]);
      if (!dehors) {
        const base = Math.floor(k / 2);
        return { k, a: entier(base + 1, base + 6), dehors: 0 };
      }
      const candidats = [-3, -2, -1, 1, 2].filter((a) => 2 * a - k < 0);
      return { k, a: parmi(candidats), dehors: 1 };
    }
    case "pointHyperbole":
      return { k: parmi([1, 2, 3, 4, 5, 6, 8, 9]) };
    case "sauveteur": {
      const dehors = Math.random() < PROBA_BORNE;
      const s = entier(0, VITESSES.length - 1);
      const V = VITESSES[s]!;
      const js = [1, 2, 3, 4, 5, 6].filter((j) => V.den * j >= 20 && V.den * j <= 80);
      const j = parmi(js);
      const h = V.den * j;
      const u = V.num * j;
      if (!dehors) {
        const L = 5 * entier(Math.ceil((u + 10) / 5), Math.floor((u + 80) / 5));
        return { s, h, L, dehors: 0 };
      }
      const L = entier(Math.max(5, Math.ceil(u / 2)), u - 3);
      return { s, h, L, dehors: 1 };
    }
    case "cable": {
      for (;;) {
        const T = parmi(TRIPLETS);
        const c = entier(T.cMin, T.cMax);
        const L = T.p * c;
        const somme = T.q * c;
        const js: number[] = [];
        for (let j = 1; T.q * j < somme; j++) {
          const a = T.q * j;
          if (a >= 0.2 * somme && a <= 0.8 * somme && 2 * a !== somme) js.push(j);
        }
        if (js.length === 0) continue;
        const a = T.q * parmi(js);
        return { L, a, b: somme - a, r: T.r * c };
      }
    }
  }
}

/** Copie 5e (6h), « station d'épuration » du manuel 6h (usines à 4 km et 2 km de la route, 6 km entre leurs pieds :
 * x = 4 km, 6√2 km) : a, b de 1 à 8 km, L de 4 à 16 km, x₀ = aL ⁄ (a + b) entier, √(L² + (a + b)²) NON entier (sinon
 * c'est la situation du câble). */
function donneesStation(): Record<string, number> {
  for (;;) {
    const a = entier(1, 8);
    const b = entier(1, 8);
    const L = entier(4, 16);
    const s = a + b;
    if (a === b || (a * L) % s !== 0) continue;
    const x0 = (a * L) / s;
    if (x0 < 1 || x0 > L - 1) continue;
    const R2 = L * L + s * s;
    if (Number.isInteger(Math.sqrt(R2))) continue;
    return { L, a, b, r: 0, station: 1 };
  }
}

export const CATALOGUE_VARIANTES: { id: IdCatalogueOptimisationDistance; label: string }[] = [
  { id: "pointRacine", label: "Point de y = √(kx) le plus proche d'un point de l'axe" },
  { id: "pointHyperbole", label: "Point de y = k/x le plus proche de l'origine" },
  { id: "sauveteur", label: "Sauveteur : course puis nage (temps minimal)" },
  { id: "cable", label: "Câble passant par la rive (longueur minimale)" },
  // Copie 5e (6h) : variante AJOUTÉE EN FIN (indice 4), codes 0–3 et tirage libre de l'adaptateur inchangés.
  { id: "station", label: "Station d'épuration au bord d'une route (manuel)" },
];

/** Les quatre variantes de 5gen71 (tirage libre de l'adaptateur et des codes, inchangé). */
const VARIANTES_ORIGINE = CATALOGUE_VARIANTES.slice(0, 4) as { id: VarianteOptimisationDistance; label: string }[];

export function construire(variante: IdCatalogueOptimisationDistance): ExerciceOptimisationDistance {
  if (variante === "station") return { variante: "cable", d: donneesStation() };
  return { variante, d: donnees(variante) };
}

export function construireAvecVariante(id: string): ExerciceOptimisationDistance {
  const v = CATALOGUE_VARIANTES.find((x) => x.id === id);
  return construire(v ? v.id : parmi(VARIANTES_ORIGINE).id);
}

export function genererExerciceOptimisationDistance(): ExerciceOptimisationDistance {
  return construire(parmi(VARIANTES_ORIGINE).id);
}

/** Tirage libre de l'appli 5e (6h) : la station d'épuration une fois sur cinq. */
export function genererExercice56gen97Libre(): ExerciceOptimisationDistance {
  return Math.random() < 1 / 5 ? construire("station") : genererExerciceOptimisationDistance();
}
