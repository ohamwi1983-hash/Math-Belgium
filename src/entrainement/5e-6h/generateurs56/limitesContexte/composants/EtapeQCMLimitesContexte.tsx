// Copie 5e (6h) de `5e-4h/components5e/EtapeQCMLimitesContexte.tsx` (56gen63 ← 5gen23, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceLimitesContexte, OptionInterpretation } from "../../../../5e-4h/core5e/limitesContexte.types";
import type { PhaseLimitesContexte } from "../moteur/typesLimitesContexte";
import { consignePhaseRiche } from "../ui/formatLimitesContexte";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { CalculatriceScientifique } from "../../../../5e-4h/components5e/CalculatriceScientifique";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import { aidesContexteLimites } from "../ui/retoursLimitesContexte";

interface Props {
  exercice: ExerciceLimitesContexte;
  phase: PhaseLimitesContexte;
  options: OptionInterpretation[];
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (indexChoisi: number | null) => void;
  verifier: (indexChoisi: number | null) => boolean;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran QCM "interprétation"/"AV sens"/"croissance-régression" — motif du précédent 4e
 * (`EtapeInterpretationOptimisation.tsx`) : `optionsInterpretation`, phrases pré-écrites (une seule
 * correcte, ordre mélangé à la génération), jamais de saisie libre en français. */
export function EtapeQCMLimitesContexte({ exercice, phase, options, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, verifier, validation}: Props) {
  const [choix, setChoix] = useState<number | null>(null);
  const apresEchec = tentativesUtilisees > 0;
  const erronee = apresEchec && choix !== null && !verifier(choix);

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={consignePhaseRiche(exercice, phase)} />
      </p>

      <div className="options-grid">
        {options.map((option, index) => (
          <button
            key={index}
            type="button"
            className={`btn${choix === index ? " toggle-active" : ""}${erronee && choix === index ? " is-erronee" : ""}`}
            onClick={() => setChoix(index)}
          >
            {option.texte}
          </button>
        ))}
      </div>

      <CalculatriceScientifique />
      <PiedEcranFonctions
        aides={aidesContexteLimites(exercice, phase)}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={() => choix !== null && onValider(choix)}
        vide={choix === null}
        illisible={false}
        texteIllisible=""
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        validation={validation}
      />
    </div>
  );
}
