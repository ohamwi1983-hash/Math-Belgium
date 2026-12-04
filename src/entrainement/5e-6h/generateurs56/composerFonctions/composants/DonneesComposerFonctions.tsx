// Copie 5e (6h) de `5e-4h/components5e/DonneesComposerFonctions.tsx` (56gen54 ← 5gen3, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceComposerFonctions } from "../../../../5e-4h/core5e/composerFonctions.types";
import { Katex } from "../../../../5e-4h/components/Katex";

interface Props {
  exercice: ExerciceComposerFonctions;
}

/** Bloc "données" persistant, affiché sur les 5 écrans de 5gen3 — f(x) et g(x) restent toujours
 * visibles, l'élève n'a jamais à les retenir par cœur pour construire f∘g/g∘f. */
export function DonneesComposerFonctions({ exercice }: Props) {
  return (
    <div className="equation-box">
      <Katex expression={exercice.f.latex} block />
      <Katex expression={exercice.g.latex} block />
    </div>
  );
}
