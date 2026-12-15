// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeQuestionQuizCombinatoire.tsx` (64gen80, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import type { QuestionVraiFaux } from "../core6e/quizCombinatoire.types";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";

interface Props {
  question: QuestionVraiFaux;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur6e/sessionQuizCombinatoire.ts`). Structure identique à 6gen69 et 6gen68/67/66/65. Énoncé
 * rendu via `RenduFragments` (texte/LaTeX mêlés — voir `core6e/quizCombinatoire.types.ts`). */
export function EtapeQuestionQuizCombinatoire({ question, onValider }: Props) {
  const [choix, setChoix] = useState<boolean | null>(null);

  return (
    <div>
      <p className="prompt-text">
        <RenduFragments fragments={question.enonce} />
      </p>

      <div className="options-grid-compact">
        <button type="button" className={`btn${choix === true ? " toggle-active" : ""}`} onClick={() => setChoix(true)}>
          Vrai
        </button>
        <button type="button" className={`btn${choix === false ? " toggle-active" : ""}`} onClick={() => setChoix(false)}>
          Faux
        </button>
      </div>

      <button type="button" className="btn btn-primary" disabled={choix === null} onClick={() => choix !== null && onValider(choix)}>
        Valider
      </button>
    </div>
  );
}
