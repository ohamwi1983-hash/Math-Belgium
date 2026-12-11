/**
 * Profil d'instance de `6gen26` (« Calcul d'aires par intégrale ») pour le TIRAGE ÉQUILIBRÉ des
 * évaluations (`AdaptateurFeuilleExercices.profilInstance`, `.claude/rules/feuilles-evaluations.md`).
 *
 * Est un cas particulier ce qui RACCOURCIT la résolution — jamais un verdict : le signe de f (familles
 * A, B, C) et l'ordre des courbes (famille D) sont ce que l'élève doit DÉCIDER, ils ne sont donc
 * jamais filtrés. Mesures sur 5 000 tirages par variante (rapport de la refonte papier) :
 * - A : une borne nulle (F(0) se calcule de tête) — exponentielle ≈ 28 %, trigonométrique ≈ 66 %,
 *   rationnelle 0 % (0 est exclu du domaine de 1/x) ;
 * - B : racines opposées (−r et r : la parité du § 3 du cours divise le calcul par deux) ou racine
 *   nulle (une borne vaut 0) ;
 * - C : racines −r, 0, r (fonction impaire : les deux morceaux ont la même aire) ;
 * - D (deux courbes) : g identiquement nulle (aire sous une seule courbe) ou g constante ; une borne
 *   nulle (bornes données) ou une abscisse d'intersection nulle (bornes à trouver : f − g sans terme
 *   constant, mise en évidence immédiate) — ajoutés le 10/12/2026 (audit « exercices bidons ») ;
 * - D (paramètre) : aucun (« aire visée entière » retirée le 10/12/2026 : un nombre rond ne supprime
 *   aucune étape — décision du professeur).
 *
 * Calculatrice : jamais indispensable — toutes les aires ont une valeur EXACTE (fractions ; e, ln, sin 1
 * en famille A), affichée au corrigé avant la valeur approchée. Revue des profils (décision de
 * l'utilisateur, 24/11/2026 — la Graph Math+ calcule ∫ et ∫dx entre racines / intersections) :
 * - aire entière ou fractionnaire (B, C, D « bornes données / à trouver » : polynômes à racines
 *   entières) → `'exacte'` : la calculatrice l'affiche telle quelle, ces variantes ne sont plus tirées
 *   « calculatrice autorisée » ;
 * - aire avec e, ln ou sin 1 (famille A) → `calcul` absent (tirée dans les deux cas : « interdite »
 *   inchangée), mais la consigne EXIGE la forme exacte (écran et papier ; l'écran refuse l'arrondi) ;
 * - D « paramètre » (résoudre une équation en m) : `calcul` absent.
 */
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceCalculAires } from "../../core6e/calculAires.types";

export const LIBELLE_CAS_CALCUL_AIRES =
  "Inclure un cas particulier (borne nulle, racines opposées ou nulle, racines −r, 0, r, courbe g nulle ou constante)";

function cas(liste: (string | false)[]): string | null {
  const presents = liste.filter((c): c is string => !!c);
  return presents.length === 0 ? null : presents.join("+");
}

export function profilCalculAires(e: ExerciceCalculAires): ProfilInstance {
  switch (e.famille) {
    case "A":
      return { casParticulier: e.a === 0 || e.b === 0 ? "borne-nulle" : null };
    case "B":
      // Racines opposées : seulement pour la parabole (intégrande pair) ; la cubique a une racine double.
      if (e.type === "parabole" && e.r1 === -e.r2) return { casParticulier: "racines-opposees", calcul: "exacte" };
      return { casParticulier: e.r1 === 0 || e.r2 === 0 ? "racine-nulle" : null, calcul: "exacte" };
    case "C":
      return { casParticulier: e.r2 === 0 && e.r1 === -e.r3 ? "racines-symetriques" : null, calcul: "exacte" };
    case "D":
      if (e.sousType === "parametre") return { casParticulier: null };
      {
        const zero = (e.r1 === 0 || e.r2 === 0) && (e.sousType === "bornesDonnees" ? "borne-nulle" : "racine-nulle");
        if (e.termesG.length === 0) return { casParticulier: cas(["g-nulle", zero]), calcul: "exacte" };
        return { casParticulier: cas([e.termesG.every((t) => t.type === "constante") && "g-constante", zero]), calcul: "exacte" };
      }
  }
}
