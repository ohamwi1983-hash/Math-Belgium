// Copie 6e (4h) de `6e-6h/generateurs6e/integralesDefinies/profilEvaluation.ts` (64gen19 ← 6gen25, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Profil d'instance de `6gen25` (« Intégrales définies ») pour le TIRAGE ÉQUILIBRÉ des évaluations
 * (`.claude/rules/feuilles-evaluations.md`).
 *
 * Cas particuliers (ils RACCOURCISSENT la résolution) :
 * - valeur moyenne sur un intervalle de longueur 1 (la division par b − a disparaît) ;
 * - intégrale nulle sur un intervalle symétrique (f impaire : résultat lisible sans calcul).
 * Le scénario « paramètre » n'en a pas : la racine double du second degré est un verdict (une ou
 * deux valeurs de m), jamais un cas particulier.
 *
 * Calculatrice (scénarios simple et moyenne ; décision de l'utilisateur du 24/11/2026 — la Graph
 * Math+ des élèves de 6e calcule ∫ directement) : `'exacte'` si le résultat (l'intégrale, et la
 * valeur moyenne en mode moyenne) est un entier ou une fraction — la calculatrice l'affiche tel quel,
 * « diviser d'abord (fraction) » compris ; sinon (ln, e, π, √, arctan…) `calcul` ABSENT : la consigne
 * exige la forme exacte (la calculatrice n'en donne qu'un décimal), l'instance est proposée dans les
 * deux cas (arbitrage de l'utilisateur, 24/11/2026). Rationalité lue sur
 * la valeur exacte SYMBOLIQUE (`moteur6e/valeurExacteIntegrale.ts`), même critère que la consigne et
 * l'écran (`formeExacteExigee`). Le scénario paramètre (résoudre une équation en m) n'a pas de `calcul`.
 */
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceIntegralesDefinies } from "../../../6e-6h/core6e/integralesDefinies.types";
import { formeExacteExigee } from "../../../6e-6h/moteur6e/verificationIntegralesDefinies";

export const LIBELLE_CAS_INTEGRALES_DEFINIES =
  "Inclure un cas particulier (borne nulle, valeur moyenne sur un intervalle de longueur 1, intégrale nulle par symétrie)"; // 6e (4h) : scénario « paramètre » retiré

function cas(liste: (string | false)[]): string | null {
  const presents = liste.filter((c): c is string => !!c);
  return presents.length === 0 ? null : presents.join("+");
}

/** Cas particuliers facultatifs ajoutés le 10/12/2026 (audit « exercices bidons ») : borne nulle (harmonisé
 * avec 6gen26 / 6gen27 / 6gen28 / 6gen84) et, pour le paramètre polynomial, une des valeurs de m égale à 0
 * (équation du second degré en m sans terme constant). Le NOMBRE de valeurs de m reste un verdict. */
export function profilIntegralesDefinies(e: ExerciceIntegralesDefinies): ProfilInstance {
  if (e.scenario === "parametre") {
    const mNulle = e.technique === "polynomiale" && e.solutionsM.some((m) => Math.abs(m) < 1e-9);
    return { casParticulier: mNulle ? "solution-nulle" : null };
  }
  const integrale = e.primitive.primitiveReference(e.b) - e.primitive.primitiveReference(e.a);
  const nulle = Math.abs(integrale) < 1e-9 && Math.abs(e.a + e.b) < 1e-9;
  const borneNulle = e.a === 0 || e.b === 0;
  // Forme exacte exigée : `calcul` absent (tirée « interdite » ET « autorisée »).
  const calcul = formeExacteExigee(e) ? {} : { calcul: "exacte" as const };
  if (e.scenario === "simple") return { casParticulier: cas([borneNulle && "borne-nulle", nulle && "integrale-nulle"]), ...calcul };
  return {
    casParticulier: cas([borneNulle && "borne-nulle", Math.abs(e.b - e.a - 1) < 1e-9 && "intervalle-longueur-1", nulle && "integrale-nulle"]),
    ...calcul,
  };
}
