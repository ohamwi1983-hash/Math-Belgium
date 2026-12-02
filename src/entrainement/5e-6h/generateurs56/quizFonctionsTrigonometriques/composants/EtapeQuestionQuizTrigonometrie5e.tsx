// Copie 5e (6h) de `5e-4h/components5e/EtapeQuestionQuizTrigonometrie5e.tsx` (56gen42 ← 5gen40, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { QuestionVraiFaux5e } from "../core/quizTrigonometrie5e.types";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  question: QuestionVraiFaux5e;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur5e/sessionQuizTrigonometrie5e.ts`). Structure mécaniquement identique à
 * `EtapeQuestionQuizFonctions5e.tsx` (chapitre 1, 5gen39) et à
 * `EtapeQuestionQuizFonctionsReference.tsx` (4e, gen59-62). */
export function EtapeQuestionQuizTrigonometrie5e({ question, onValider }: Props) {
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
