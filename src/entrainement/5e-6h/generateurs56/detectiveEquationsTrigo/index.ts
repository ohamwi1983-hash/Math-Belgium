import type { ExerciceDetective56 } from "../communDetective56";
import { entier, finInstance, parmi } from "../communDetective56";
import { LEURRES } from "./modele";

/**
 * `56gen178` — « Détective d'erreurs : équations trigonométriques » (5e (6h), chapitre « Équations et inéquations
 * trigonométriques », carte en fin du point 8, processus 3 TRANSFÉRER ; chantier DÉTECTIVES du 14/12/2026). Mécanique de
 * 56gen94 ⁄ 56gen117 (socle commun `communDetective56`).
 *
 * DÉCOMPOSITION
 * - Étapes de l'élève : (1) trouver la PREMIÈRE ligne fausse de la résolution (les suivantes en découlent) ; (2) nommer la
 *   règle du cours mal appliquée ; (3) refaire la ligne et redonner l'ensemble des solutions.
 * - Variantes = types d'erreur, un par piège du cours (renvois « (cours, point n) ») :
 *   `secondeFamille` (point 4 : seconde famille du sinus prise pour celle du cosinus, ou l'inverse) ; `periodeNonDivisee`
 *   (point 4 : trig(nx) = c, le « + 2kπ » pas divisé par n) ; `tangentePeriode` (point 4 : tan, période 2kπ au lieu de kπ) ;
 *   `tanMoins` (point 4 : tan A = −tan B recopié en A = B + kπ) ; `divisionCos` (point 5 : division par cos x, les
 *   solutions de cos x = 0 perdues) ; `duplicationFausse` (points 2 et 5 : cos 2x avec le mauvais signe, mauvaise équation
 *   en t) ; `inequationArc` (point 7 : l'arc complémentaire lu sur le cercle) ; `extremumNegatif` (point 8 : A < 0, le
 *   maximum pris quand le sinus vaut 1).
 * - Pièges des données : aucun (le type d'erreur EST la réponse de l'écran 2) ; valeurs remarquables (π ⁄ 6, π ⁄ 4, π ⁄ 3).
 * - Écrans : ligne fausse (choix) ; erreur (quatre descriptions, choix) ; correction : séries de solutions comme 5gen10
 *   (« Aucune solution ⁄ Au moins une série d'angles », une série par ligne « ex : π/5 + kπ/7 ou pi/5 + kpi/7 », réunions
 *   comparées : « kπ » = « 2kπ » et « π + 2kπ ») ou, pour l'inéquation, les deux bornes x₁ et x₂ de l'arc (valeurs exactes).
 * - Aides (deux niveaux, jamais la réponse) : contrôler chaque ligne ⁄ la règle de chaque ligne ; refaire la ligne ⁄ la règle
 *   du cours ; la règle ⁄ la méthode de la correction.
 * - Vérification : séries LUES avant tout verdict (illisible → sans tentative ; décimales proches → « valeur approchée »,
 *   sans tentative) ; réponse de la copie → message ciblé.
 * `Math.random()` seul : `?code=` rejoue le tirage (données, ordre des descriptions et des conclusions, puis `av`).
 */

export type VarianteDT = "secondeFamille" | "periodeNonDivisee" | "tangentePeriode" | "tanMoins" | "divisionCos" | "duplicationFausse" | "inequationArc" | "extremumNegatif";

export interface ExerciceDT extends ExerciceDetective56 {
  variante: VarianteDT;
  /** Nombres tirés (sens propre à chaque variante, voir `modele.ts`). */
  d: Record<string, number>;
}

export const CATALOGUE_VARIANTES: { id: VarianteDT; label: string }[] = [
  { id: "secondeFamille", label: "sin x = c ou cos x = c — seconde famille de l'autre fonction" },
  { id: "periodeNonDivisee", label: "trig(nx) = c — « + 2kπ » non divisé par n" },
  { id: "tangentePeriode", label: "tan — période 2kπ au lieu de kπ" },
  { id: "tanMoins", label: "tan A = −tan B — le signe « − » oublié" },
  { id: "divisionCos", label: "sin 2x = c cos x — division par cos x" },
  { id: "duplicationFausse", label: "cos 2x — formule de duplication fausse" },
  { id: "inequationArc", label: "Inéquation — l'autre arc du cercle" },
  { id: "extremumNegatif", label: "Extremums — A < 0, maximum mal placé" },
];

/** Indices dans `VALEURS_REMARQUABLES` (modele.ts) : ±1/2, ±√2/2, ±√3/2. */
const INDICES_VALEURS = [0, 1, 2, 3, 4, 5];
/** Tangentes remarquables : ±√3/3, ±1, ±√3. */
const INDICES_TAN = [0, 1, 2, 3, 4, 5];
/** Déphasages (en unités de π, numérateur ⁄ dénominateur). */
const PHASES: [number, number][] = [
  [1, 6],
  [-1, 6],
  [1, 4],
  [-1, 4],
  [1, 3],
  [-1, 3],
];

function donnees(v: VarianteDT): Record<string, number> {
  switch (v) {
    case "secondeFamille":
      return { fn: entier(0, 1), c: parmi(INDICES_VALEURS) };
    case "periodeNonDivisee":
      return { fn: entier(0, 1), c: parmi(INDICES_VALEURS), n: parmi([2, 3, 4]) };
    case "tangentePeriode": {
      const [pn, pd] = parmi(PHASES);
      return { t: parmi(INDICES_TAN), pn, pd };
    }
    case "tanMoins": {
      for (;;) {
        const p = parmi([2, 3, 4]);
        const q = parmi([1, 1, 2]);
        if (p === q) continue;
        const [un, ud] = parmi([[0, 1], ...PHASES]);
        const [wn, wd] = parmi(PHASES);
        if (tanMoinsValide(p, q, un / ud, wn / wd)) return { p, q, un, ud, wn, wd };
      }
    }
    case "divisionCos":
      return { c: parmi(INDICES_VALEURS) };
    case "duplicationFausse":
      return { fn: entier(0, 1), s: parmi([1, -1]) };
    case "inequationArc":
      return { fn: entier(0, 1), c: parmi(INDICES_VALEURS), sens: entier(0, 1), strict: entier(0, 1) };
    case "extremumNegatif": {
      const [pn, pd] = parmi(PHASES);
      return { A: parmi([-2, -3, -4, -5]), n: parmi([1, 2, 3]), pn, pd, b: parmi([-2, -1, 1, 2, 3]) };
    }
  }
}

/** Aucune solution (juste ou de la copie) ne rend une tangente indéfinie : pas de valeur à rejeter. */
function tanMoinsValide(p: number, q: number, u: number, w: number): boolean {
  const PI = Math.PI;
  const defini = (x: number) => Math.abs(Math.cos(x)) > 1e-6;
  for (let k = -12; k <= 12; k++) {
    const xJ = ((-u - w) * PI + k * PI) / (p + q);
    const xC = ((w - u) * PI + k * PI) / (p - q);
    for (const x of [xJ, xC]) if (!defini(p * x + u * PI) || !defini(q * x + w * PI)) return false;
  }
  return true;
}

export function construire(variante: VarianteDT): ExerciceDT {
  const d = donnees(variante);
  return { ...finInstance(variante, LEURRES[variante]), variante, d };
}

export function construireAvecVariante(id: string): ExerciceDT {
  return construire(CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? parmi(CATALOGUE_VARIANTES).id);
}

export function genererExerciceDT(): ExerciceDT {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
