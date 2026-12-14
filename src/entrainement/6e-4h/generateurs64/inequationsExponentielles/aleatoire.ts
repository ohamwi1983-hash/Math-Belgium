// Copie 6e (4h) de `6e-6h/generateurs6e/inequationsExponentielles/aleatoire.ts` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
/** Couche A (6e) — petits helpers de tirage partagés par les 5 familles de `6gen10`. Dupliqués
 * plutôt qu'importés d'un autre générateur — convention déjà établie sur ce chantier (voir
 * `generateurs6e/equationsExponentielles/aleatoire.ts`/`generateurs6e/limitesExponentielles/aleatoire.ts`). */

export function tirerEntier(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function tirerEntierNonNul(min: number, max: number): number {
  let v = 0;
  while (v === 0) v = tirerEntier(min, max);
  return v;
}

export function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

/** Tire 2 éléments DISTINCTS (sans remise) dans `candidats`. */
export function tirerDeuxDistincts<T>(candidats: readonly T[]): [T, T] {
  const a = tirerParmi(candidats);
  let b = tirerParmi(candidats);
  while (b === a) b = tirerParmi(candidats);
  return [a, b];
}
