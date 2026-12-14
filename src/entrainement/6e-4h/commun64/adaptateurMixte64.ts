import type { AdaptateurFeuilleExercices } from "../../export/genererFeuilleExercices";
import { adaptateurMixte } from "../../5e-6h/commun56/adaptateurMixte";

/**
 * Adaptateur papier d'une copie 6e (4h) qui réunit deux générateurs 6e (6h) : l'aiguillage par instance d'
 * `adaptateurMixte` (5e (6h), IMPORTÉ) — côté A d'abord, côté B (instances marquées `cote64`) en fin de catalogue —,
 * mais un tirage LIBRE qui couvre les deux côtés (`tirageLibre64`, le même que l'appli : un `?code=` libre rouvre le
 * même exercice), au prorata du nombre de variantes de chaque côté.
 */
export function tirageLibre64<A, B>(a: AdaptateurFeuilleExercices<A>, b: AdaptateurFeuilleExercices<B>): () => A | B {
  const na = (a.catalogueVariantes ?? []).length || 1;
  const nb = (b.catalogueVariantes ?? []).length || 1;
  return () => (Math.random() * (na + nb) < na ? a.genererInstance() : b.genererInstance());
}

export function adaptateurMixte64<A, B>(a: AdaptateurFeuilleExercices<A>, b: AdaptateurFeuilleExercices<B>, estB: (x: A | B) => x is B): AdaptateurFeuilleExercices<A | B> {
  return { ...adaptateurMixte(a, b, estB), genererInstance: tirageLibre64(a, b) };
}
