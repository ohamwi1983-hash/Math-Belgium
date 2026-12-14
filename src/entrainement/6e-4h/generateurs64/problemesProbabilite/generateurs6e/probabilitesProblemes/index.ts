// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/probabilitesProblemes/index.ts` (64gen64, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceProbabilitesProblemes } from "../../core6e/probabilitesProblemes.types";
import { construireFamilleA, genererFamilleA } from "./familleA";
import { construireFamilleB, genererFamilleB } from "./familleB";
import { construireFamilleC, genererFamilleC } from "./familleC";
import { construireFamilleEMixteAvecDemande, genererFamilleEMixte } from "./familleE";
import { construireFamilleF, genererFamilleF } from "./familleF";

/**
 * 64gen64 « Probabilité : problèmes » (6e (4h), « Probabilité ») — copie séparée de 6gen33, réduite aux familles des
 * exercices « Transférer » du manuel 4h :
 * - A anniversaires (n personnes, n de 4 à 8 ; on passe par « tous des jours différents ») — ex. 30 ;
 * - B épreuves répétées indépendantes (chemins de l'arbre comptés, jamais de coefficient de dénombrement) : « au moins k »
 *   et « au moins un de chaque » — ex. 31, 32, 13 a ;
 * - C trois éléments indépendants de probabilités différentes, exactement 1 ou 2 concernés — ex. 35 d, 37 b, 29 b ;
 * - E arbre conditionnel en problème (données mélangées à réattribuer, puis P(c₁|E) ou P(c₁|Ē) par la définition de la
 *   probabilité conditionnelle ; ni « Bayes » ni « probabilités totales » nommés) — ex. 25, 34 ;
 * - F circuits en série, en parallèle ou mixtes (fiabilité d'un autre montage, ou affirmation à juger) — ex. 37 c–d.
 * RETIRÉE : G « mélange de deux urnes » (dé truqué choisi au hasard puis formule des probabilités totales : aucun exercice
 * du manuel 4h de cette forme). Tirage équiprobable parmi les 5 familles gardées (6gen33 : 6) ; à variante égale, mêmes
 * tirages que 6gen33.
 */

function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

const FAMILLES: readonly ("A" | "B" | "C" | "E" | "F")[] = ["A", "B", "C", "E", "F"];

export function genererExerciceProbabilitesProblemes(): ExerciceProbabilitesProblemes {
  const famille = tirerParmi(FAMILLES);
  switch (famille) {
    case "A":
      return genererFamilleA();
    case "B":
      return genererFamilleB();
    case "C":
      return genererFamilleC();
    case "E":
      return genererFamilleEMixte();
    case "F":
      return genererFamilleF();
  }
}

/** Identifiants de variante forcée — granularité "ce qui change la structure de la question" (même
 * principe que `6gen30`/`6gen31`/`6gen32`), jamais un identifiant par tirage numérique individuel. */
export type IdVarianteProbabilitesProblemes =
  | "A-n4"
  | "A-n8"
  | "B-auMoinsK"
  | "B-unDeChaqueResultat"
  | "C-k1"
  | "C-k2"
  | "E-mixte-effet"
  | "E-mixte-pasEffet"
  | "F-serie-comparer"
  | "F-serie-verifier"
  | "F-parallele-comparer"
  | "F-parallele-verifier"
  | "F-mixte-comparer"
  | "F-mixte-verifier";

export const CATALOGUE_VARIANTES: { id: IdVarianteProbabilitesProblemes; label: string }[] = [
  { id: "A-n4", label: "A — anniversaires, n = 4" },
  { id: "A-n8", label: "A — anniversaires, n = 8" },
  { id: "B-auMoinsK", label: "B — épreuves répétées, P(au moins k succès)" },
  { id: "B-unDeChaqueResultat", label: "B — épreuves répétées, au moins un succès et au moins un échec" },
  { id: "C-k1", label: "C — probabilités différentes, exactement 1 élément concerné" },
  { id: "C-k2", label: "C — probabilités différentes, exactement 2 éléments concernés" },
  { id: "E-mixte-effet", label: "E — arbre conditionnel en problème, P(c₁ | E)" },
  { id: "E-mixte-pasEffet", label: "E — arbre conditionnel en problème, P(c₁ | non E)" },
  { id: "F-serie-comparer", label: "F — série, fiabilité d'un autre montage" },
  { id: "F-serie-verifier", label: "F — série, vrai ou faux sur un autre montage" },
  { id: "F-parallele-comparer", label: "F — parallèle, fiabilité d'un autre montage" },
  { id: "F-parallele-verifier", label: "F — parallèle, vrai ou faux sur un autre montage" },
  { id: "F-mixte-comparer", label: "F — mixte, fiabilité d'un autre montage" },
  { id: "F-mixte-verifier", label: "F — mixte, vrai ou faux sur un autre montage" },
];

export function construireAvecVarianteId(id: IdVarianteProbabilitesProblemes): ExerciceProbabilitesProblemes {
  switch (id) {
    case "A-n4":
      return construireFamilleA(4);
    case "A-n8":
      return construireFamilleA(8);
    case "B-auMoinsK":
      return construireFamilleB(4, "auMoinsK");
    case "B-unDeChaqueResultat":
      return construireFamilleB(4, "unDeChaqueResultat");
    case "C-k1":
      return construireFamilleC(1);
    case "C-k2":
      return construireFamilleC(2);
    case "E-mixte-effet":
      return construireFamilleEMixteAvecDemande("cause1SachantEffet");
    case "E-mixte-pasEffet":
      return construireFamilleEMixteAvecDemande("cause1SachantPasEffet");
    case "F-serie-comparer":
      return construireFamilleF("serie", "comparerValeur");
    case "F-serie-verifier":
      return construireFamilleF("serie", "verifierAffirmation");
    case "F-parallele-comparer":
      return construireFamilleF("parallele", "comparerValeur");
    case "F-parallele-verifier":
      return construireFamilleF("parallele", "verifierAffirmation");
    case "F-mixte-comparer":
      return construireFamilleF("mixte", "comparerValeur");
    case "F-mixte-verifier":
      return construireFamilleF("mixte", "verifierAffirmation");
  }
}
