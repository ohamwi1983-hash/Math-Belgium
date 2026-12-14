// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/integralesProblemes/familleE.ts` (64gen26, « Intégrales et primitives »).
import type { ExerciceFamilleA_Direct } from "../../../../../6e-6h/core6e/calculPrimitives.types";
import type { ExerciceIntegraleMoyenne } from "../../../../../6e-6h/core6e/integralesDefinies.types";
import type { ContexteFamilleE, ExerciceFamilleE_Problemes } from "../../core6e/integralesProblemes.types";

/**
 * Couche A (6e) — famille E de `6gen29` : valeur moyenne en contexte applicatif, RÉUTILISE
 * DIRECTEMENT le type `ExerciceIntegraleMoyenne` (`core6e/integralesDefinies.types.ts`, 6gen25) et,
 * côté Couche B (`moteur6e/verificationIntegralesProblemes.ts`), les fonctions
 * `diagnostiquerFinalIntegrale`/`diagnostiquerValeurMoyenne` de `moteur6e/verificationIntegralesDefinies.ts`
 * — jamais réimplémentées (voir en-tête `core6e/integralesProblemes.types.ts`).
 *
 * `primitive` — un `ExerciceFamilleA_Direct` MINIMAL (au plus 2 termes affines : m·t et une
 * constante) construit ICI plutôt qu'emprunté à `generateurs6e/calculPrimitives/` : les 8 formes de
 * terme possibles là-bas (ln, arctan, 1/x...) produiraient un "taux de variation d'un stock/cours
 * de bourse" incohérent narrativement — mais l'objet reste 100% conforme au contrat
 * `ExerciceFamilleA_Direct` de `core6e/calculPrimitives.types.ts`, donc 100% compatible avec la
 * vérification empruntée sans aucune adaptation.
 */

function entierEntre(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function choisir<T>(options: T[]): T {
  return options[Math.floor(Math.random() * options.length)];
}

interface OptionsInterpretation {
  optionsInterpretation: { valeur: string; label: string }[];
  interpretationCorrecte: string;
}

function melanger<T>(liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/** f(t) est un TAUX (unités/jour, €/jour) : sa valeur moyenne est le TAUX DE VARIATION MOYEN — le
 * taux constant qui produirait la même variation totale —, jamais le niveau moyen du stock ou du
 * cours (audit 6e ch.4, erreur d'interprétation corrigée : « niveau moyen » reste un distracteur).
 * Ordre des options mélangé à chaque tirage (la bonne réponse n'a pas de position fixe). */
function optionsPourContexte(contexte: ContexteFamilleE): OptionsInterpretation {
  if (contexte === "stock") {
    return {
      interpretationCorrecte: "taux_moyen",
      optionsInterpretation: melanger([
        { valeur: "taux_moyen", label: "Le taux de variation moyen du stock (en unités par jour) : le taux constant qui donnerait la même variation totale sur la période." },
        { valeur: "niveau_moyen", label: "Le niveau moyen du stock sur la période." },
        { valeur: "variation_totale", label: "La variation totale du stock sur la période." },
        { valeur: "final", label: "Le niveau du stock à la fin de la période." },
      ]),
    };
  }
  return {
    interpretationCorrecte: "taux_moyen",
    optionsInterpretation: melanger([
      { valeur: "taux_moyen", label: "Le taux de variation moyen du cours (en € par jour) : le taux constant qui donnerait la même variation totale sur la période." },
      { valeur: "niveau_moyen", label: "Le cours moyen de l'action sur la période." },
      { valeur: "variation_totale", label: "La variation totale du cours sur la période." },
      { valeur: "final", label: "Le cours de l'action à la fin de la période." },
    ]),
  };
}

/** f(t) = m·t + c (au moins un coefficient non nul) — taux de variation. */
function construirePrimitive(): ExerciceFamilleA_Direct {
  const m = choisir([-3, -2, -1, 1, 2, 3]);
  const c = entierEntre(-5, 5);
  const termes = c === 0 ? [{ type: "puissance" as const, coef: m, n: 1 }] : [{ type: "puissance" as const, coef: m, n: 1 }, { type: "constante" as const, coef: c }];
  return {
    famille: "A",
    sousType: "direct",
    termes,
    primitiveReference: (t: number) => (m / 2) * t * t + c * t,
    integrandeReference: (t: number) => m * t + c,
  };
}

export function construireFamilleE(): ExerciceFamilleE_Problemes {
  const contexte: ContexteFamilleE = Math.random() < 0.5 ? "stock" : "action";
  // 6e (4h) : jamais une intégrale nulle — la valeur moyenne vaudrait alors 0, égale à l'intégrale, et l'oubli de la
  // division par (b − a) serait jugé juste (défaut de 6gen29, trouvé par `scripts/verif-6e4h/ch2-B-collecteur.ts`, non
  // corrigé en 6e (6h)).
  let primitive = construirePrimitive();
  let b = choisir([4, 6, 8, 10]);
  while (primitive.primitiveReference(b) === 0) {
    primitive = construirePrimitive();
    b = choisir([4, 6, 8, 10]);
  }
  const exerciceMoyenne: ExerciceIntegraleMoyenne = { scenario: "moyenne", primitive, a: 0, b };
  const { optionsInterpretation, interpretationCorrecte } = optionsPourContexte(contexte);
  return { famille: "E", contexte, exerciceMoyenne, optionsInterpretation, interpretationCorrecte };
}
