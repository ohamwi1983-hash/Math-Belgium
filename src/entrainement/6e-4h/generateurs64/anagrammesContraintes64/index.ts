// Copie 6e (4h) de `6e-6h/generateurs6e/anagrammesContraintes/index.ts` (64gen73 ← 6gen103, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice103, Variante103 } from "./core/anagrammesContraintes";
import { consonnesDe, nbOccurrences, voyellesDe } from "./core/anagrammesContraintes";
import { MOTS_REPETES, lettresDuMot } from "../../../6e-6h/core6e/motsLotH";

/**
 * Copie 6e (4h) `64gen73` — « Anagrammes et contraintes » (« Analyse combinatoire », point `permutations-repetitions`) :
 * GARDÉES anagrammes (− 1 : explor. 2 KARIM, ANNE, YVETTE, CLEMENCE ; ex. 11 d, 4 i), commence par une lettre (ex. 11 c
 * « commençant par c »), voyelles groupées en bloc (ex. 11 c « lettres groupées », bloc et ordre interne) ; RETIRÉE
 * « jamais côte à côte » (complément des lettres collées : le manuel 4h ne le demande pas).
 *
 * Origine — Couche A — générateur de `6gen103` « Anagrammes et contraintes ». `Math.random()` seul (le
 * `?code=` rejoue le tirage). Mots réels de la liste partagée ; « voyelles groupées » : mots sans Y
 * (voyelle ambiguë) avec au moins deux voyelles et deux consonnes ; « jamais côte à côte » : une
 * lettre présente exactement deux fois ; « commence par » : lettre répétée une fois sur deux (piège :
 * le nombre de cette lettre baisse d'un).
 */

const parmi = <T,>(t: readonly T[]): T => t[Math.floor(Math.random() * t.length)]!;

const MOTS_BLOC = MOTS_REPETES.filter((m) => !m.includes("Y") && voyellesDe(m).length >= 2 && consonnesDe(m).length >= 2);
const MOTS_DOUBLES = MOTS_REPETES.filter((m) => lettresDuMot(m).some((l) => l.nb === 2));

function tirer(variante: Variante103): Exercice103 {
  switch (variante) {
    case "anagrammes":
      return { variante, mot: parmi(MOTS_REPETES) };
    case "commencePar": {
      const mot = parmi(MOTS_REPETES.filter((m) => m.length <= 9));
      const ls = lettresDuMot(mot);
      const rep = ls.filter((l) => l.nb > 1);
      const seul = ls.filter((l) => l.nb === 1);
      const pool = Math.random() < 0.5 && seul.length > 0 ? seul : rep;
      return { variante, mot, lettre: parmi(pool).lettre };
    }
    case "bloc":
      return { variante, mot: parmi(MOTS_BLOC) };
    case "jamaisCote": {
      const mot = parmi(MOTS_DOUBLES);
      const lettre = parmi(lettresDuMot(mot).filter((l) => l.nb === 2)).lettre;
      return { variante, mot, lettre };
    }
  }
}

export const CATALOGUE_103: { id: Variante103; label: string }[] = [
  { id: "anagrammes", label: "Nombre d'anagrammes (le mot lui-même retiré)" },
  { id: "commencePar", label: "Mots qui commencent par une lettre donnée" },
  { id: "bloc", label: "Voyelles groupées (un bloc)" },
];
// Retirée en 6e (4h) : « jamaisCote » (deux lettres identiques jamais côte à côte, par le complément) — pas au manuel 4h.
// Son tirage (`tirer("jamaisCote")`) reste pour ne pas toucher aux types ; il n'est plus jamais appelé.

export function construireAvecVariante103(id: string): Exercice103 {
  const v = CATALOGUE_103.find((x) => x.id === id);
  return tirer(v ? v.id : parmi(CATALOGUE_103).id);
}

export function genererExercice103(): Exercice103 {
  return tirer(parmi(CATALOGUE_103).id);
}

export { nbOccurrences };
