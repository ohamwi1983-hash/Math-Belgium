// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeQuestionQuizIntegralesPrimitives.tsx` (64gen27, « Intégrales et primitives »).
import { useState } from "react";
import type { QuestionVraiFaux } from "../core6e/quizIntegralesPrimitives.types";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";

interface Props {
  question: QuestionVraiFaux;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur6e/sessionQuizIntegralesPrimitives.ts`). Structure identique à 6gen66 et 6gen65. Énoncé
 * rendu via `RenduFragments` (texte/LaTeX mêlés, seule différence réelle avec 6gen64 — voir
 * `core6e/quizIntegralesPrimitives.types.ts`). */
export function EtapeQuestionQuizIntegralesPrimitives({ question, onValider }: Props) {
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
