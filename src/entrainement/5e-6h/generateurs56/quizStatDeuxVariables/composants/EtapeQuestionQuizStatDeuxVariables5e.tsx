// Copie 5e (6h) de `5e-4h/components5e/EtapeQuestionQuizStatDeuxVariables5e.tsx` (56gen118 ← 5gen82, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { QuestionVraiFaux5e } from "../core/quizStatDeuxVariables5e.types";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  question: QuestionVraiFaux5e;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur5e/sessionQuizStatDeuxVariables5e.ts`). Structure mécaniquement identique à
 * `EtapeQuestionQuizLimites5e.tsx` (chapitre 4, 5gen42), `EtapeQuestionQuizSuites5e.tsx` (chapitre
 * 3, 5gen41), `EtapeQuestionQuizTrigonometrie5e.tsx` (chapitre 2, 5gen40) et à
 * `EtapeQuestionQuizFonctions5e.tsx` (chapitre 1, 5gen39). */
export function EtapeQuestionQuizStatDeuxVariables5e({ question, onValider }: Props) {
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
