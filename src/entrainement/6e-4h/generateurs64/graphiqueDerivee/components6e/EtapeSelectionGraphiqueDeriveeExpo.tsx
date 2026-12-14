// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeSelectionGraphiqueDeriveeExpo.tsx` (64gen10, « Fonctions exponentielles et logarithmes »).
import { Katex } from "../../../../6e-6h/components/Katex";
import type { ExerciceGraphiqueDeriveeExponentielle } from "../../../../6e-6h/core6e/graphiquesDeriveeExponentielles.types";
import type { AideAvecLatex } from "../ui6e/formatGraphiquesDeriveeExponentielles";
import { CONSIGNE_GENERALE, calculerViewBoxGraphique, consigneEcranSelection, formatFonctionLatex } from "../ui6e/formatGraphiquesDeriveeExponentielles";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { EtapeSelectionGraphiqueQCM } from "../../../../6e-6h/components6e/EtapeSelectionGraphiqueQCM";
import { GrapheOptionDeriveeExpo } from "./GrapheOptionDeriveeExpo";

interface Props {
  exercice: ExerciceGraphiqueDeriveeExponentielle;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (indexChoisi: number) => void;
  validation?: ValidationEtapeProps | null;
}

/** Écran "selection" (les 4 familles, `6gen8`) — en-tête propre à ce générateur ; le corps du QCM
 * (4 graphiques lettrés A→D empilés, non cliquables, + 4 boutons de choix texte séparés + Valider)
 * est délégué à `EtapeSelectionGraphiqueQCM`, partagé avec 6gen5/6gen11/6gen20/6gen21. */
export function EtapeSelectionGraphiqueDeriveeExpo({ exercice, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation}: Props) {
  const viewBox = calculerViewBoxGraphique(exercice);

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={formatFonctionLatex(exercice)} />
          </div>
        }
      />
      <p className="prompt-text">{consigneEcranSelection()}</p>

      <EtapeSelectionGraphiqueQCM
        nombreOptions={exercice.candidats.length}
        renderGraphique={(index, largeur, hauteur) => <GrapheOptionDeriveeExpo exercice={exercice} index={index} viewBox={viewBox} largeur={largeur} hauteur={hauteur} />}
        aideNiveau1={aideNiveau1}
        aideNiveau2={aideNiveau2}
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={onValider}
        validation={validation}
      />
    </div>
  );
}
