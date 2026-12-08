// Copie 5e (6h) de `5e-4h/components5e/EtapeReconnaissanceEquationTrig.tsx` (56gen119 ← 5gen10, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceEquationTrigonometrique, FamilleEquationTrigonometrique } from "../../../../5e-4h/core5e/equationsTrigonometriques.types";
import { CONSIGNE_RECONNAISSANCE, OPTIONS_FAMILLE, formatEnonceEquationTrigonometriqueLatex } from "../ui/formatEquationTrigonometrique";
import { CONSIGNE_GENERALE_EQUATION_TRIG } from "../../../../5e-4h/ui5e/formatEquationTrig";
import { decouperEquationLongueLatex } from "../../../../5e-4h/ui5e/blocFitterEquation";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";

interface Props {
  exercice: ExerciceEquationTrigonometrique;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (choix: FamilleEquationTrigonometrique) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran 0 (commun aux 4 familles) — choix catégoriel à 4 options
 * (`.options-grid-compact` + `.btn.toggle-active`, même convention que le reste de la plateforme)
 * suivi d'un bouton "Valider" persistant — jamais d'auto-soumission au clic. Aucune aide sur cet
 * écran (question de reconnaissance, jamais assistée). */
export function EtapeReconnaissanceEquationTrig({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [choix, setChoix] = useState<FamilleEquationTrigonometrique | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_EQUATION_TRIG}
        blocDonnees={
          <div className="equation-box equation-box-termes">
            {decouperEquationLongueLatex(formatEnonceEquationTrigonometriqueLatex(exercice)).map((morceau, i) => (
              <Katex key={i} expression={morceau} />
            ))}
          </div>
        }
      />
      <p className="prompt-text">{CONSIGNE_RECONNAISSANCE}</p>
      <div className="options-grid-compact">
        {OPTIONS_FAMILLE.map((option) => (
          <button key={option.id} type="button" className={choix === option.id ? "btn toggle-active" : "btn"} onClick={() => setChoix(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
      {!validation && (
        <>
        <button type="button" className="btn btn-primary" disabled={choix === null} onClick={() => choix !== null && onValider(choix)}>
          Valider
        </button>
        {montrerErreurs && (
          <p className="alert-error" role="alert">
            Incorrect — tentative {tentativesUtilisees}/{tentativesMax}, réessaie.
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
