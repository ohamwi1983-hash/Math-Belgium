// Copie (56gen176, « Géométrie analytique de l'espace », 14/12/2026) du quiz 56gen152 (`quizProduitScalaire`, lui-même copie de 56gen130 via 56gen65) — même mécanique, banque propre.
import { useState } from "react";
import type { QuestionVraiFaux5e } from "../core/quizAnalytiqueEspace.types";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  question: QuestionVraiFaux5e;
  onValider: (reponse: boolean) => void;
}

/** Écran unique du quiz — un choix Vrai/Faux, sans aide ni second essai (une seule tentative, voir
 * `moteur5e/sessionQuizAnalytiqueEspace.ts`). Structure mécaniquement identique à
 * `EtapeQuestionQuizSuites5e.tsx` (chapitre 3, 5gen41), `EtapeQuestionQuizTrigonometrie5e.tsx`
 * (chapitre 2, 5gen40) et à `EtapeQuestionQuizFonctions5e.tsx` (chapitre 1, 5gen39). */
export function EtapeQuestionQuizAnalytiqueEspace({ question, onValider }: Props) {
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
