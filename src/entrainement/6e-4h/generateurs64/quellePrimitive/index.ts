// Copie 6e (4h) de `6e-6h/generateurs6e/quellePrimitive/index.ts` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceBaseQuellePrimitive, ExerciceQuellePrimitive } from "./core/quellePrimitive.types";
import { construireFamilleA, construireFamilleADirecte, construireFamilleADiviserFraction, construireFamilleADiviserProduit, construireFamilleB } from "../calculPrimitives";
import { choisirPointSur, intervalleDeValidite } from "./point";

/**
 * `64gen17` « Quelle primitive ? (condition initiale) » — copie 6e (4h) de `6gen24`, réduite à ce que demande le manuel 4h
 * (ex. 11 : f(x) = 2x + 5 avec F(1) = 0, −2/x avec F(e) = 3, 3 sin x avec F(π) = 4 — primitives immédiates). Familles
 * GARDÉES : A (directe, diviser d'abord une fraction, diviser d'abord x·√x — termes du tableau du manuel 4h seulement :
 * constructeurs RESTREINTS de 64gen16, `../calculPrimitives/familles/A.ts`) et B (fonction composée, ajustement
 * numérique, sans arctan ⁄ arcsin : `../calculPrimitives/familles/B.ts`). RETIRÉES : C (changement de variable — l'ex. 11
 * n'en demande pas ; C2, C3 hors programme 4h) et G (décomposition en éléments simples, hors manuel 4h). Écrans, point
 * (a ; b), vérification, corrigé et papier : ceux de 6gen24. Tirage libre : A ou B, une chance sur deux.
 *
 * (En-tête de 6gen24 :) Couche A (6e) — point d'entrée `6gen24`. Réutilise INTÉGRALEMENT les constructeurs Couche A de
 * `6gen23` (`construireFamilleA/B/C/G` + granulaires) — jamais réimplémentés, importés tels quels
 * (Couche A ↔ Couche A, réutilisation libre — CLAUDE.md). Tirage à 2 niveaux, même principe que
 * 6gen23 (famille ÉQUIPROBABLE parmi A/B/C/G, puis sous-type équiprobable au sein de la famille,
 * géré par chaque `construireFamilleX`), plutôt qu'un tirage uniforme direct parmi les ~12 entrées
 * de `CATALOGUE_VARIANTES` (biaiserait B, qui n'a qu'un seul sous-type, contre G qui en a 4).
 */

export type IdVarianteQuellePrimitive = "A_direct" | "A_diviserFraction" | "A_diviserProduit" | "B";

export const CATALOGUE_VARIANTES: { id: IdVarianteQuellePrimitive; label: string }[] = [
  { id: "A_direct", label: "A — Primitive directe, somme de termes" },
  { id: "A_diviserFraction", label: "A — Diviser d'abord une fraction" },
  { id: "A_diviserProduit", label: "A — Diviser d'abord, avec x·√x" },
  { id: "B", label: "B — Fonction composée, ajustement numérique" },
];

const CONSTRUCTEURS_PAR_VARIANTE: Record<IdVarianteQuellePrimitive, () => ExerciceBaseQuellePrimitive> = {
  A_direct: construireFamilleADirecte,
  A_diviserFraction: construireFamilleADiviserFraction,
  A_diviserProduit: construireFamilleADiviserProduit,
  B: construireFamilleB,
};

/** Construit un `ExerciceQuellePrimitive` à partir d'une base déjà tirée + point (a,b) choisi
 * automatiquement, avec possibilité d'ÉCRASER `a`/`b` (`overrides`) — jamais la base elle-même,
 * dont les paramètres restent toujours ceux du tirage aléatoire de `exerciceBase` (convention
 * `construireAvecVarianteId(id, overrides?)`, CLAUDE.md, sans jamais casser le contrat zéro-argument
 * du générateur principal `construireQuellePrimitive` ci-dessous). */
function completerAvecPoint(exerciceBase: ExerciceBaseQuellePrimitive, overrides?: { aNum?: number; aDen?: number; b?: number }): ExerciceQuellePrimitive {
  const point = choisirPointSur(exerciceBase);
  const aNum = overrides?.aNum ?? point.aNum;
  const aDen = overrides?.aDen ?? point.aDen;
  const a = aNum / aDen;
  const exercice: ExerciceQuellePrimitive = { exerciceBase, aNum, aDen, a, b: overrides?.b ?? point.b };
  // Intervalle de validité recalculé si `a` a été imposé (sinon celui du point choisi).
  const { gauche, droite } = a === point.a ? { gauche: point.intervalleGauche ?? null, droite: point.intervalleDroite ?? null } : intervalleDeValidite(exerciceBase, a);
  if (gauche !== null || droite !== null) {
    exercice.intervalleGauche = gauche;
    exercice.intervalleDroite = droite;
  }
  return exercice;
}

export function construireAvecVarianteId(id: IdVarianteQuellePrimitive, overrides?: { aNum?: number; aDen?: number; b?: number }): ExerciceQuellePrimitive {
  return completerAvecPoint(CONSTRUCTEURS_PAR_VARIANTE[id](), overrides);
}

const FAMILLES: (() => ExerciceBaseQuellePrimitive)[] = [construireFamilleA, construireFamilleB];

export function construireQuellePrimitive(): ExerciceQuellePrimitive {
  const construireFamille = FAMILLES[Math.floor(Math.random() * FAMILLES.length)];
  return completerAvecPoint(construireFamille());
}
