// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/probabiliteHypergeometrique/aleatoire.ts` (64gen77, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
/**
 * Couche A (6e) — petits utilitaires de tirage aléatoire PROPRES à `6gen47` (fichiers de ce
 * dossier uniquement). Mirroir `denombrementFondamental/aleatoire.ts` (6gen43) — jamais importé
 * d'un autre générateur (chaque générateur garde ses propres helpers, CLAUDE.md).
 */

export function tirerEntier(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

/** Mélange de Fisher–Yates (non biaisé — `sort(() => Math.random() − 0,5)` l'était). */
export function melanger<T>(liste: readonly T[]): T[] {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
