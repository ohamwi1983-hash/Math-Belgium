// Copie 6e (4h) de `6e-6h/generateurs6e/tiragesArbres/index.ts` (64gen61 ← 6gen31, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceTiragesArbres } from "../../../6e-6h/core6e/tiragesArbres.types";
import { construireFamilleA, genererFamilleA } from "./familleA";
import { construireFamilleB } from "./familleB";
import { genererFamilleC, genererFamilleCParite, genererFamilleCSpecial } from "../../../6e-6h/generateurs6e/tiragesArbres/familleC";
import { construireFamilleD, genererFamilleD } from "./familleD";

/**
 * 6e (4h), `64gen61` « Tirages et arbres » (copie de `6gen31`, manuel 4h : ex. 6, 13, 15, 16, 33 A–B). Familles gardées :
 * A (2 ou 3 tirages avec ⁄ sans remise : ex. 13, 33 A–B), B avec 3 objets seulement (lettres et enveloppes : ex. 15 ;
 * textes réécrits sans « n! » ni « arrangement » : les 6 chemins de l'arbre des placements), C (dé truqué : ex. 16 a–b),
 * D (arbre pondéré à deux tirages : ex. 6, 13). Retirées : B à 4 ou 5 objets (dénombrement de placements).
 *
 * Couche A (6e) — point d'entrée pour `6gen31`. Tirage ÉQUIPROBABLE de la famille (A, B, C, D),
 * chaque famille tirant ensuite son propre contexte/sous-type en interne.
 */

function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

export function genererExerciceTiragesArbres(): ExerciceTiragesArbres {
  const famille = tirerParmi(["A", "B", "C", "D"] as const);
  if (famille === "A") return genererFamilleA();
  // 6e (4h) : famille B réduite à 3 objets (ex. 15 du manuel, « Le courrier ») — 4 ou 5 objets demandent de dénombrer des
  // placements (n!), hors du manuel 4h.
  if (famille === "B") return construireFamilleB(3, "une");
  if (famille === "C") return genererFamilleC();
  return genererFamilleD();
}

/** Identifiants de variante forcée — granularité « ce qui change la structure de la question » ;
 * tout le reste (effectifs, couleurs, question de l'écran 3, nombre de faces, rapport r…) est tiré au
 * hasard À L'INTÉRIEUR de la variante (audit 6e ch. 6 : une variante forcée ne fige plus un tirage).
 * `B-n3-deux` n'est plus proposé (deux positions fixées sur 3 ⟺ tout est bien placé) mais reste
 * accepté pour les plans d'évaluation déjà enregistrés (il donne alors « une position »). */
export type IdVarianteTiragesArbres =
  | "A-avecRemise-k2"
  | "A-avecRemise-k3"
  | "A-sansRemise-k2"
  | "A-sansRemise-k3"
  | "B-n3-une"
  | "B-n3-deux"
  | "B-n4-une"
  | "B-n4-deux"
  | "B-n5-une"
  | "B-n5-deux"
  | "C-special"
  | "C-parite-pair"
  | "C-parite-impair"
  | "C-parite-sousEnsemble"
  | "D-avecRemise"
  | "D-sansRemise";

export const CATALOGUE_VARIANTES: { id: IdVarianteTiragesArbres; label: string }[] = [
  { id: "A-avecRemise-k2", label: "A — Deux tirages avec remise" },
  { id: "A-avecRemise-k3", label: "A — Trois tirages avec remise" },
  { id: "A-sansRemise-k2", label: "A — Deux tirages sans remise" },
  { id: "A-sansRemise-k3", label: "A — Trois tirages sans remise" },
  { id: "B-n3-une", label: "B — Trois objets à placer" },
  { id: "C-special", label: "C — Dé truqué, une face connue" },
  { id: "C-parite-pair", label: "C — Dé truqué pair ou impair, P(pair)" },
  { id: "C-parite-impair", label: "C — Dé truqué pair ou impair, P(impair)" },
  { id: "C-parite-sousEnsemble", label: "C — Dé truqué pair ou impair, quelques faces" },
  { id: "D-avecRemise", label: "D — Arbre pondéré, avec remise" },
  { id: "D-sansRemise", label: "D — Arbre pondéré, sans remise" },
];

export function construireAvecVarianteId(id: IdVarianteTiragesArbres): ExerciceTiragesArbres {
  switch (id) {
    case "A-avecRemise-k2":
      return construireFamilleA(true, 2);
    case "A-avecRemise-k3":
      return construireFamilleA(true, 3);
    case "A-sansRemise-k2":
      return construireFamilleA(false, 2);
    case "A-sansRemise-k3":
      return construireFamilleA(false, 3);
    case "B-n3-une":
    case "B-n3-deux":
      return construireFamilleB(3, "une");
    case "B-n4-une":
      return construireFamilleB(4, "une");
    case "B-n4-deux":
      return construireFamilleB(4, "deux");
    case "B-n5-une":
      return construireFamilleB(5, "une");
    case "B-n5-deux":
      return construireFamilleB(5, "deux");
    case "C-special":
      return genererFamilleCSpecial();
    case "C-parite-pair":
      return genererFamilleCParite("pair");
    case "C-parite-impair":
      return genererFamilleCParite("impair");
    case "C-parite-sousEnsemble":
      return genererFamilleCParite("sousEnsemble");
    case "D-avecRemise":
      return construireFamilleD(true);
    case "D-sansRemise":
      return construireFamilleD(false);
  }
}
