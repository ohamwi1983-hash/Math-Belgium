// Copie (56gen130, « Orthogonalité dans l’espace », 13/12/2026) de la copie 5e (6h) du quiz 56gen65 (`quizLimitesAsymptotes`, via 56gen81) — même mécanique, banque propre.
import { useState } from "react";
import type { QuestionVraiFaux5e } from "../core/quizOrthogonalite.types";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  question: QuestionVraiFaux5e;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur5e/sessionQuizOrthogonalite.ts`). Structure mécaniquement identique à
 * `EtapeQuestionQuizSuites5e.tsx` (chapitre 3, 5gen41), `EtapeQuestionQuizTrigonometrie5e.tsx`
 * (chapitre 2, 5gen40) et à `EtapeQuestionQuizFonctions5e.tsx` (chapitre 1, 5gen39). */
export function EtapeQuestionQuizOrthogonalite({ question, onValider }: Props) {
  const [choix, setChoix] = useState<boolean | null>(null);

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={question.enonce} />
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
