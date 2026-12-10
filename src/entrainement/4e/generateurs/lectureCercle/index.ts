import type { ExerciceLectureCercle, VarianteLectureCercle } from "../../core/lectureCercle.types";

/**
 * Générateur de gen122 « Lire sur le cercle trigonométrique ». Tout le hasard passe par
 * `Math.random` (`genererAvecCode` : le QR code rouvre le même point M).
 *
 * Position de M tirée AVANT l'angle, chacun des 16 angles avec la même probabilité 1/16 (décision du
 * 10/12/2026 : avant, 90° et 270° avaient 10 % chacun et les axes 30 % des tirages — sur-représentés) :
 * - axe vertical (90°, 270° : « tan θ n'est pas définie », un verdict) : 12,5 % ;
 * - axe horizontal (0°, 180° : tan θ = 0, cas particulier facultatif) : 12,5 % ;
 * - quadrant strict : 75 %, soit 18,75 % par quadrant, puis l'angle du premier quadrant 30°, 45° ou
 *   60° équiprobable.
 * Même consommation de `Math.random` par branche qu'avant : seuls les `?code=` dont le premier
 * nombre tombait entre 0,125 et 0,3 changent d'angle.
 * Une seule variante : θ en degrés (le radian n'est pas enseigné en 4e). Le tirage libre consomme
 * toujours un `Math.random` pour la variante : les `?code=` déjà imprimés rouvrent le même point M.
 */

function choisir<T>(liste: readonly T[]): T {
  return liste[Math.floor(Math.random() * liste.length)]!;
}

export const CATALOGUE_VARIANTES: { id: VarianteLectureCercle; label: string }[] = [
  { id: "degres", label: "Angle θ en degrés" },
];

/** Angle de M (degrés), selon la répartition ci-dessus. */
export function tirerAngle(): number {
  const r = Math.random();
  if (r < 0.125) return choisir([90, 270]);
  if (r < 0.25) return choisir([0, 180]);
  const ref = choisir([30, 45, 60]);
  const quadrant = choisir([1, 2, 3, 4]);
  return quadrant === 1 ? ref : quadrant === 2 ? 180 - ref : quadrant === 3 ? 180 + ref : 360 - ref;
}

export function genererLectureCercle(variante: VarianteLectureCercle): ExerciceLectureCercle {
  return { variante, angle: tirerAngle() };
}

export function construireAvecVariante(id: string): ExerciceLectureCercle {
  if (!CATALOGUE_VARIANTES.some((v) => v.id === id)) return genererExerciceLectureCercle();
  return genererLectureCercle(id as VarianteLectureCercle);
}

export function genererExerciceLectureCercle(): ExerciceLectureCercle {
  return genererLectureCercle(choisir(CATALOGUE_VARIANTES).id);
}
