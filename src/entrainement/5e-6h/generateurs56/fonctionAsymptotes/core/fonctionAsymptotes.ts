// Copie 5e (6h) de `5e-4h/core5e/fonctionAsymptotes.ts` (56gen62 ← 5gen65, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche core — `5gen65` « Retrouver une fonction à partir de ses asymptotes » (5e ch. 4, § 5,
 * processus 2 APPLIQUER). La FORME de f est donnée, avec ses asymptotes et un point du graphe :
 * - homographique : f(x) = (ax + b)/(x + d), AV x = p, AH y = k, point A(x₀ ; y₀) → d = −p, a = k,
 *   b = y₀(x₀ − p) − kx₀ ;
 * - oblique : f(x) = ax + b + c/(x − p), AV x = p₀, AO y = mx + q, point A → p = p₀, a = m, b = q,
 *   c = (y₀ − mx₀ − q)(x₀ − p₀).
 * Les variantes « graphique » donnent les mêmes données à LIRE sur un graphique complet (asymptotes
 * en pointillés, valeurs sur les lignes de la grille, A sur un nœud). Cinq écrans : asymptote
 * verticale, asymptote horizontale / oblique, point, f(x), vérification (limite à droite de p).
 * Tout est entier ; le numérateur ne s'annule jamais en p (sinon ce serait un trou, pas une AV).
 */

export type VarianteFonctionAsymptotes = "homographique" | "oblique" | "graphiqueHomographique" | "graphiqueOblique" | "deuxAV";

export interface ExerciceFonctionAsymptotes {
  variante: VarianteFonctionAsymptotes;
  /** Homographique : p, k, x0, y0, b. Oblique : p, m, q, c, x0, y0. */
  d: Record<string, number>;
}

export const estOblique = (e: ExerciceFonctionAsymptotes): boolean => e.variante === "oblique" || e.variante === "graphiqueOblique";
export const estGraphique = (e: ExerciceFonctionAsymptotes): boolean => e.variante.startsWith("graphique");
/** Copie 5e (6h) (chantier D2, 04/12/2026, manuel : exercice 22 c) : f(x) = k + n/((x − r)(x − s)), deux AV x = r et
 * x = s (r < s, rangées dans d.p et d.s), AH y = k (d.k), point A → n (d.n) = (y₀ − k)(x₀ − r)(x₀ − s). */
export const estDeuxAV = (e: ExerciceFonctionAsymptotes): boolean => e.variante === "deuxAV";

export function fonction(e: ExerciceFonctionAsymptotes): (x: number) => number {
  const d = e.d;
  if (estOblique(e)) return (x) => d.m * x + d.q + d.c / (x - d.p);
  if (estDeuxAV(e)) return (x) => d.k + d.n / ((x - d.p) * (x - d.s));
  return (x) => (d.k * x + d.b) / (x - d.p);
}

/** Numérateur de la forme homographique en p (≠ 0), ou c pour la forme oblique. */
export function numerateurEnP(e: ExerciceFonctionAsymptotes): number {
  if (estDeuxAV(e)) return e.d.n / (e.d.p - e.d.s);
  return estOblique(e) ? e.d.c : e.d.k * e.d.p + e.d.b;
}

/** Signe de la limite à droite de p (±∞). */
export const limiteDroite = (e: ExerciceFonctionAsymptotes): number => (numerateurEnP(e) > 0 ? Infinity : -Infinity);

/** Points de contrôle (hors de p). */
export function pointsControle(e: ExerciceFonctionAsymptotes): number[] {
  const p = e.d.p;
  return [p - 2.7, p - 0.6, p + 0.45, p + 1.9, p + 5.3];
}

/** Fenêtre des variantes graphiques (carrée, même échelle). */
export const FENETRE = { xmin: -7, xmax: 7, ymin: -7, ymax: 7 };
