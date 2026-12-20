// Copie 6e (4h) de `6e-6h/generateurs6e/equationsExpLog/index.ts` (64gen5 ← 6gen14, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceEquationsExpLog, FamilleEquationsExpLog } from "../../../6e-6h/core6e/equationsExpLog.types";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";
import { construireG } from "./familles/G";
import { tirerParmi } from "./aleatoire";

/** 6e (4h) (64gen5, copie de 6gen14) : familles A à E gardées (ex. 16, 22, 23, 24 du manuel 4h : base^(mx+n) = C,
 * logarithmes des deux membres, changement de variable t = eˣ, logₐ x = k, logarithmes combinés avec CE et solution
 * à rejeter) ; G « toujours vrai / toujours faux » RETIRÉE du catalogue (aucun exercice de ce type au manuel 4h ; son
 * code reste, hors catalogue). */
export const CATALOGUE_FAMILLES: { id: FamilleEquationsExpLog; label: string }[] = [
  { id: "A", label: "A — Une puissance égale à un nombre" },
  { id: "B", label: "B — Bases différentes, ln des deux membres" },
  { id: "C", label: "C — Poser t = aˣ, second degré" },
  { id: "D", label: "D — logₐ(x) = k" },
  { id: "E", label: "E — Combiner des logarithmes, solution à rejeter" },
];

const CONSTRUCTEURS: Record<FamilleEquationsExpLog, () => ExerciceEquationsExpLog> = {
  A: construireA,
  B: construireB,
  C: construireC,
  D: construireD,
  E: construireE,
  G: construireG,
};

export function construireAvecFamilleId(id: FamilleEquationsExpLog): ExerciceEquationsExpLog {
  return CONSTRUCTEURS[id]();
}

/** Tirage ÉQUIPROBABLE parmi les 6 familles (A à E et G ; la famille F « changement de base en x »
 * a été retirée, base inconnue hors cours) — même principe que `exponentiellesProblemes/index.ts`
 * (6gen12). */
export function genererExerciceEquationsExpLog(): ExerciceEquationsExpLog {
  return construireAvecFamilleId(tirerParmi(CATALOGUE_FAMILLES.map((c) => c.id)));
}
