import type { ExerciceDetective56 } from "../communDetective56";
import { entier, finInstance, parmi } from "../communDetective56";
import { LEURRES } from "./modele";

/**
 * `56gen177` — « Détective d'erreurs : continuité » (5e (6h), chapitre « Continuité », carte en fin du point 5,
 * processus 3 TRANSFÉRER ; chantier DÉTECTIVES du 14/12/2026). Mécanique de 56gen94 ⁄ 56gen117 (socle commun
 * `communDetective56`).
 *
 * DÉCOMPOSITION
 * - Étapes de l'élève : (1) relire la copie ligne par ligne et trouver la PREMIÈRE ligne fausse (les suivantes en
 *   découlent) ; (2) nommer la règle du cours mal appliquée ; (3) refaire la ligne et reprendre la fin de la résolution.
 * - Variantes = types d'erreur, un par piège du cours (renvois « (cours, point n) ») :
 *   `domaineOublie` (point 1 : limites à gauche ⁄ à droite égales, mais a ∉ dom f) ; `pointIsole` (point 1 : limites
 *   égales mais ≠ f(a)) ; `parametreDivision` (point 1 : paramètre, division par m qui perd m = 0) ; `factorisation`
 *   (point 3 : forme 0 ⁄ 0, numérateur mal factorisé, mauvais prolongement) ; `epsilonDelta` (point 2 : δ = |m|·ε au lieu
 *   de ε ⁄ |m|) ; `bolzanoSansContinuite` (point 5 : rationnelle « continue » sur [a ; b] alors qu'elle n'est pas définie
 *   en un réel de [a ; b]) ; `produitPositif` (point 5 : f(a)·f(b) > 0 pris pour « pas de zéro ») ; `dichotomie` (point 5 :
 *   la mauvaise moitié gardée, la suite cohérente sur un intervalle qui ne contient plus le zéro).
 * - Pièges des données : aucun (le type d'erreur EST la réponse de l'écran 2) ; nombres entiers ou décimaux courts.
 * - Écrans : ligne fausse (choix, 1 tentative) ; erreur (quatre descriptions, choix) ; correction : liste des valeurs de m
 *   (« Aucune valeur ⁄ Au moins une valeur », un champ par valeur), k (champ), δ (champ : tout 0 < δ ≤ ε ⁄ |m| est juste),
 *   les bornes a₃ et b₃ (deux champs côte à côte), ou la conclusion (choix, 1 tentative) pour les erreurs de raisonnement
 *   (domaine, point isolé, Bolzano ×2).
 * - Aides (deux niveaux, jamais la réponse) : contrôler les lignes une à une ⁄ la règle de chaque ligne ; refaire la ligne
 *   ⁄ la règle du cours ; la règle du cours ⁄ la méthode de la correction.
 * - Vérification : choix comparés à leur identifiant ; champs LUS avant tout verdict (illisible → sans tentative) ;
 *   reprendre la valeur de la copie → message ciblé.
 * `Math.random()` seul : `?code=` rejoue le tirage (données, ordre des descriptions et des conclusions, puis `av`).
 */

export type VarianteDC = "domaineOublie" | "pointIsole" | "parametreDivision" | "factorisation" | "epsilonDelta" | "bolzanoSansContinuite" | "produitPositif" | "dichotomie";

export interface ExerciceDC extends ExerciceDetective56 {
  variante: VarianteDC;
  /** Nombres tirés (sens propre à chaque variante, voir `modele.ts`). */
  d: Record<string, number>;
}

export const CATALOGUE_VARIANTES: { id: VarianteDC; label: string }[] = [
  { id: "domaineOublie", label: "Continuité en a — a n'est pas dans le domaine" },
  { id: "pointIsole", label: "Continuité en a — limites égales mais différentes de f(a)" },
  { id: "parametreDivision", label: "Paramètre — division par m, une valeur perdue" },
  { id: "factorisation", label: "Forme 0 ⁄ 0 — numérateur mal factorisé" },
  { id: "epsilonDelta", label: "Critère ε–δ — δ multiplié au lieu de divisé" },
  { id: "bolzanoSansContinuite", label: "Bolzano — continuité sur [a ; b] non vérifiée" },
  { id: "produitPositif", label: "Bolzano — f(a)·f(b) > 0 pris pour « aucun zéro »" },
  { id: "dichotomie", label: "Dichotomie — la mauvaise moitié gardée" },
];

const sauf0 = (min: number, max: number) => {
  for (;;) {
    const v = entier(min, max);
    if (v !== 0) return v;
  }
};

function donnees(v: VarianteDC): Record<string, number> {
  switch (v) {
    case "domaineOublie": {
      for (;;) {
        const a = parmi([-2, -1, 1, 2, 3]);
        const c = entier(-5, 5);
        const m = parmi([2, 3, 4, -1, -2, -3]);
        const q = a * a + c - m * a;
        if (Math.abs(q) <= 12 && q !== 0) return { a, c, m, q };
      }
    }
    case "pointIsole": {
      for (;;) {
        const a = parmi([-2, -1, 1, 2, 3]);
        const b = entier(-4, 4);
        const c = sauf0(-6, 6);
        const L = a * a + b * a + c;
        const v = L + parmi([-4, -3, -2, -1, 1, 2, 3, 4]);
        if (Math.abs(L) <= 15) return { a, b, c, L, v };
      }
    }
    case "parametreDivision":
      return { c: parmi([1, 2, 3, -1, -2]), k: parmi([2, 3, 4, 5, -2, -3, -4]), u: sauf0(-6, 6) };
    case "factorisation": {
      for (;;) {
        const a = parmi([-3, -2, -1, 1, 2, 3, 4]);
        const r = sauf0(-5, 5);
        if (r !== a && r !== -a) return { a, r };
      }
    }
    case "epsilonDelta": {
      const m = parmi([2, 3, 4, 5, -2, -3, -4, -5]);
      return { m, p: sauf0(-9, 9), a: parmi([-3, -2, -1, 1, 2, 3, 4]), eps: parmi([0.06, 0.12, 0.24, 0.3, 0.6]) };
    }
    case "bolzanoSansContinuite": {
      const a = entier(-3, 1);
      const L = parmi([3, 4, 5]);
      const b = a + L;
      const c = entier(a + 1, b - 1);
      const z = Math.random() < 0.5 ? entier(b + 1, b + 4) : entier(a - 4, a - 1);
      return { a, b, c, z };
    }
    case "produitPositif": {
      const r1 = entier(-4, 2);
      const r2 = entier(r1 + 1, r1 + 4);
      return { r1, r2, a: r1 - entier(1, 2), b: r2 + entier(1, 2) };
    }
    case "dichotomie":
      return dichotomie();
  }
}

/** f(x) = x³ + px + q, un seul zéro dans ]a ; a + 1[ ; |f(m)| ≥ 0,05 en chaque milieu calculé (signe lisible au centième). */
function dichotomie(): Record<string, number> {
  for (;;) {
    const p = entier(1, 5);
    const a = entier(-2, 1);
    const f = (x: number) => x ** 3 + p * x;
    const lo = -f(a + 1) + 1;
    const hi = -f(a) - 1;
    if (lo > hi) continue;
    const q = entier(lo, hi);
    const g = (x: number) => f(x) + q;
    if (!(g(a) < 0 && g(a + 1) > 0) || q === 0) continue;
    const mi: number[] = [];
    for (let j = 1; j < 8; j++) mi.push(a + j / 8);
    if (mi.some((m) => Math.abs(g(m)) < 0.05)) continue;
    return { p, q, a };
  }
}

export function construire(variante: VarianteDC): ExerciceDC {
  const d = donnees(variante);
  return { ...finInstance(variante, LEURRES[variante]), variante, d };
}

export function construireAvecVariante(id: string): ExerciceDC {
  return construire(CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? parmi(CATALOGUE_VARIANTES).id);
}

export function genererExerciceDC(): ExerciceDC {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
