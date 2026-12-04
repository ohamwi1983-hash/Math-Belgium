// Copie 5e (6h) de `5e-4h/components5e/BlocDonneesEtudeComplete.tsx` (56gen64 ← 5gen24, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceEtudeCompletePipeline } from "../core/etudeComplete.types";
import { formatDonneesLatex } from "../ui/formatEtudeComplete";
import { Katex } from "../../../../5e-4h/components/Katex";

/** Bloc "données" redondant — l'expression de f(x) SANS le préfixe "f(x)=" (déjà annoncé par la
 * consigne générale "Recherche toutes les asymptotes de la fonction f(x) ci-dessous :"), visible sur
 * TOUS les écrans du pipeline principal. */
export function BlocDonneesEtudeComplete({ exercice }: { exercice: ExerciceEtudeCompletePipeline }) {
  return (
    <div className="equation-box equation-box-donnees">
      <Katex expression={formatDonneesLatex(exercice)} block />
    </div>
  );
}
