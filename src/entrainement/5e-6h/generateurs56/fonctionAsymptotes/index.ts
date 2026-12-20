// Copie 5e (6h) de `5e-4h/generateurs5e/fonctionAsymptotes/index.ts` (56gen62 ← 5gen65, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceFonctionAsymptotes, VarianteFonctionAsymptotes } from "./core/fonctionAsymptotes";
import { FENETRE } from "./core/fonctionAsymptotes";

/**
 * Couche A — générateur de `5gen65` « Retrouver une fonction à partir de ses asymptotes ».
 * `Math.random()` seul (le `?code=` rejoue le tirage). Tout est entier :
 * - homographique : p ≠ 0 de −4 à 4, k ≠ 0 de −4 à 4, A(x₀ ; y₀) entier, b de −12 à 12, kp + b ≠ 0 ;
 * - oblique : m ∈ {±1, ±2}, q de −5 à 5, p ≠ 0 de −4 à 4, x₀ − p diviseur de c, c ∈ {±1, ±2, ±3, ±4, ±6} ;
 * - graphiques : mêmes formes dans la fenêtre [−7 ; 7]² (p, k de −3 à 3 ; m = ±1, |q| ≤ 2), A à au
 *   moins une unité des asymptotes et dans le cadre (|x₀|, |y₀| ≤ 6).
 */

function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)]!;
}
const entier = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const nonNul = (a: number, b: number) => {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
};

function homographique(graphe: boolean): Record<string, number> {
  for (;;) {
    const lim = graphe ? 3 : 4;
    const p = nonNul(-lim, lim);
    const k = nonNul(-lim, lim);
    const x0 = p + parmi([-3, -2, -1, 1, 2, 3]);
    const y0 = graphe ? entier(-6, 6) : entier(-8, 8);
    const b = y0 * (x0 - p) - k * x0;
    if (Math.abs(b) > 12 || k * p + b === 0 || y0 === k) continue;
    if (graphe && (Math.abs(x0) > 6 || Math.abs(y0 - k) < 1 || Math.abs(x0) < 1 && Math.abs(y0) < 1)) continue;
    if (graphe) {
      // La courbe doit rester lisible : |f| ≤ 7 aux bords de la fenêtre (asymptote vue de loin).
      const f = (x: number) => (k * x + b) / (x - p);
      if (Math.abs(f(FENETRE.xmin)) > 6.5 || Math.abs(f(FENETRE.xmax)) > 6.5) continue;
    }
    return { p, k, x0, y0, b };
  }
}

function oblique(graphe: boolean): Record<string, number> {
  for (;;) {
    const m = graphe ? parmi([1, -1]) : parmi([1, -1, 2, -2]);
    const q = graphe ? entier(-2, 2) : entier(-5, 5);
    const p = graphe ? nonNul(-2, 2) : nonNul(-4, 4);
    const c = parmi(graphe ? [1, 2, 3, 4, -1, -2, -3, -4] : [1, 2, 3, 4, 6, -1, -2, -3, -4, -6]);
    const diviseurs = [1, 2, 3, 4, 6].filter((x) => c % x === 0);
    const delta = parmi(diviseurs) * parmi([1, -1]);
    const x0 = p + delta;
    const y0 = m * x0 + q + c / delta;
    if (!Number.isInteger(y0)) continue;
    if (graphe && (Math.abs(x0) > 6 || Math.abs(y0) > 6 || Math.abs(delta) < 1)) continue;
    if (!graphe && Math.abs(y0) > 20) continue;
    return { p, m, q, c, x0, y0 };
  }
}

/** Copie 5e (6h) — deux AV et une AH (manuel, exercice 22 c) : r < s de −5 à 5, s − r ≥ 2 ; k ≠ 0 de −3 à 3 ;
 * x₀ hors de r et s avec |(x₀ − r)(x₀ − s)| ≤ 12 ; y₀ = k + t (t ≠ 0, |t| ≤ 3) ; n = t·(x₀ − r)(x₀ − s). */
function deuxAV(): Record<string, number> {
  for (;;) {
    const p = entier(-5, 3);
    const s = p + entier(2, 5);
    if (s > 5) continue;
    const k = nonNul(-3, 3);
    const x0 = entier(-6, 6);
    const produit = (x0 - p) * (x0 - s);
    if (produit === 0 || Math.abs(produit) > 12) continue;
    const tt = nonNul(-3, 3);
    return { p, s, k, n: tt * produit, x0, y0: k + tt };
  }
}

export const CATALOGUE_VARIANTES: { id: VarianteFonctionAsymptotes; label: string }[] = [
  { id: "homographique", label: "(ax + b)/(x + d) : asymptotes et un point" },
  { id: "oblique", label: "mx + p + c/(x − r) : asymptotes et un point" },
  { id: "graphiqueHomographique", label: "(ax + b)/(x + d) lue sur un graphique" },
  { id: "graphiqueOblique", label: "mx + p + c/(x − r) lue sur un graphique" },
  // Copie 5e (6h) : variante AJOUTÉE EN FIN (indice 4), codes 0–3 inchangés.
  { id: "deuxAV", label: "k + n/((x − r)(x − s)) : asymptotes et un point" },
];

/** Les quatre variantes de 5gen65 (tirage libre de l'adaptateur et des codes, inchangé). */
const VARIANTES_ORIGINE = CATALOGUE_VARIANTES.slice(0, 4);

export function construire(variante: VarianteFonctionAsymptotes): ExerciceFonctionAsymptotes {
  const graphe = variante.startsWith("graphique");
  const d = variante === "deuxAV" ? deuxAV() : variante === "homographique" || variante === "graphiqueHomographique" ? homographique(graphe) : oblique(graphe);
  return { variante, d };
}

export function construireAvecVarianteId(id: string): ExerciceFonctionAsymptotes {
  const v = CATALOGUE_VARIANTES.find((x) => x.id === id);
  return construire(v ? v.id : parmi(VARIANTES_ORIGINE).id);
}

export function genererExerciceFonctionAsymptotes(): ExerciceFonctionAsymptotes {
  return construire(parmi(VARIANTES_ORIGINE).id);
}

/** Tirage libre de l'appli 5e (6h) : « deux AV » une fois sur cinq, sinon le tirage de 5gen65. */
export function genererExercice56gen62Libre(): ExerciceFonctionAsymptotes {
  return Math.random() < 1 / 5 ? construire("deuxAV") : genererExerciceFonctionAsymptotes();
}
