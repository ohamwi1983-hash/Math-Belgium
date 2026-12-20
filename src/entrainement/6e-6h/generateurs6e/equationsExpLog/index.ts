import type { ExerciceEquationsExpLog, FamilleEquationsExpLog } from "../../core6e/equationsExpLog.types";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";
import { construireG } from "./familles/G";
import { tirerParmi } from "./aleatoire";

export const CATALOGUE_FAMILLES: { id: FamilleEquationsExpLog; label: string }[] = [
  { id: "A", label: "A — aᵐˣ⁺ⁿ = C : log direct ou inutile" },
  { id: "B", label: "B — Bases différentes, ln des deux membres" },
  { id: "C", label: "C — Changement de variable t, second degré" },
  { id: "D", label: "D — logₐ(x) = k" },
  { id: "E", label: "E — Combiner des log, solution à rejeter" },
  { id: "G", label: "G — Toujours vraie ou toujours fausse" },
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
