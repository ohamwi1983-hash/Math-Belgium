// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/paradoxesProbabilites/index.ts` (64gen65, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceDeuxEnfants, ExerciceMere, ExerciceParadoxesProbabilites } from "../../core6e/paradoxesProbabilites.types";

/**
 * 64gen65 « Quand l'intuition se trompe » (6e (4h), « Probabilité ») — copie séparée de 6gen76, familles gardées :
 * - Méré (au moins un 6 en 4 lancers contre au moins un double six en 24 ⁄ 25 lancers : événement contraire et produit
 *   pour des lancers indépendants — introduction du manuel, ex. 1 c « tortue », (5⁄6)ⁿ) ;
 * - deux enfants (« au moins un garçon » ou « l'aîné est un garçon » : les compositions {2 garçons, 1 et 1, 2 filles} ne
 *   sont PAS équiprobables — synthèse 5, contre-exemple de l'équiprobabilité, ex. 4 c ; univers restreint, P(B|A)).
 * RETIRÉE : Monty Hall (arbre de l'animateur : aucun exercice du manuel 4h). L'anniversaire (ex. 30) est dans 64gen64 A.
 * À variante égale, mêmes tirages que 6gen76 ; tirage libre : Méré ou deux enfants à parts égales.
 *
 * Couche A (6e) — générateur de `6gen76` « Quand l'intuition se trompe ». N'utilise QUE
 * `Math.random()` : le `?code=` (`export/codeExercice.ts::avecGraine`) rejoue donc exactement le
 * même tirage, ici comme dans l'adaptateur de feuilles (`exportEvaluation.ts`).
 *
 * Le nombre d'options de conclusion par famille vit dans `ui6e/formatParadoxesProbabilites.ts`
 * (`NOMBRE_OPTIONS_CONCLUSION`, dupliqué ici en constante pour ne pas importer la couche UI).
 */

const NOMBRE_OPTIONS_CONCLUSION = { mere: 4, deuxEnfants: 4 } as const;

function melange(n: number): number[] {
  const t = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

function construireMere(k: 24 | 25): ExerciceMere {
  return { famille: "mere", kLancersDouble: k, ordreConclusion: melange(NOMBRE_OPTIONS_CONCLUSION.mere) };
}

function construireDeuxEnfants(information: "auMoinsUn" | "rang"): ExerciceDeuxEnfants {
  return {
    famille: "deuxEnfants",
    information,
    rang: Math.random() < 0.7 ? "aine" : "cadet",
    sexe: Math.random() < 0.5 ? "garcon" : "fille",
    ordreConclusion: melange(NOMBRE_OPTIONS_CONCLUSION.deuxEnfants),
  };
}

export type IdVarianteParadoxesProbabilites = "mere-24" | "mere-25" | "enfants-auMoinsUn" | "enfants-rang";

export const CATALOGUE_VARIANTES: { id: IdVarianteParadoxesProbabilites; label: string }[] = [
  { id: "mere-24", label: "Méré — 4 lancers d'un dé contre 24 lancers de deux dés" },
  { id: "mere-25", label: "Méré — 4 lancers d'un dé contre 25 lancers de deux dés" },
  { id: "enfants-auMoinsUn", label: "Deux enfants — « au moins un »" },
  { id: "enfants-rang", label: "Deux enfants — « l'aîné » ou « le cadet »" },
];

export function construireAvecVarianteId(id: IdVarianteParadoxesProbabilites): ExerciceParadoxesProbabilites {
  switch (id) {
    case "mere-24":
      return construireMere(24);
    case "mere-25":
      return construireMere(25);
    case "enfants-auMoinsUn":
      return construireDeuxEnfants("auMoinsUn");
    case "enfants-rang":
      return construireDeuxEnfants("rang");
  }
}

/** Tirage libre : famille équiprobable (Méré ou deux enfants ; 6gen76 tirait aussi Monty Hall, retiré de la copie 4h). */
export function genererExerciceParadoxesProbabilites(): ExerciceParadoxesProbabilites {
  if (Math.random() < 1 / 2) return construireMere(Math.random() < 0.5 ? 24 : 25);
  return construireDeuxEnfants(Math.random() < 0.5 ? "auMoinsUn" : "rang");
}
