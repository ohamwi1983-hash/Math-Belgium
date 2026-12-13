import type { ExerciceDC } from "./index";
import { nomReel } from "./index";

/** Remplace les noms canoniques des sommets (lettres A à H dans un mot tout en capitales : « AB », « ABCD », « B ») par
 * leurs noms réels, lettre par lettre (permutation appliquée d'un coup). Les mots français ne sont jamais touchés. */
export function renommer(e: ExerciceDC): (str: string) => string {
  return (str) => str.replace(/\b[A-Z]+\b/g, (mot) => mot.replace(/[A-H]/g, (c) => nomReel(e, c)));
}
