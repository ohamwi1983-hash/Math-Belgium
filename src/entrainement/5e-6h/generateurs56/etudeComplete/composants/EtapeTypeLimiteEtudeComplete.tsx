// Copie 5e (6h) de `5e-4h/components5e/EtapeTypeLimiteEtudeComplete.tsx` (56gen64 ← 5gen24, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import { aidesEtude } from "../ui/retoursEtudeComplete";
import type { ExerciceEtudeCompletePipeline } from "../core/etudeComplete.types";
import { CONSIGNE_GENERALE_ETUDE_COMPLETE, consignePhase, formatLabelTypeLimiteLatex } from "../ui/formatEtudeComplete";
import { Katex } from "../../../../5e-4h/components/Katex";
import { BlocDonneesEtudeComplete } from "./BlocDonneesEtudeComplete";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { CalculatriceScientifique } from "../../../../5e-4h/components5e/CalculatriceScientifique";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";

type Choix = "infini" | "pointVide";

interface Props {
  exercice: ExerciceEtudeCompletePipeline;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (choix: Choix[]) => void;
  diagnostiquer?: (choix: Choix[]) => boolean[];
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "typeLimite" (2e écran du pipeline) — UN combobox natif par exclusion, classification
 * ∞ (vraie asymptote verticale) vs 0/0 (point vide), label empilé `\lim_{x\to r} f(x)=` au-dessus de
 * chaque combobox. */
export function EtapeTypeLimiteEtudeComplete({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [choix, setChoix] = useState<(Choix | null)[]>(exercice.exclusions.map(() => null));
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = choix.every((c) => c !== null);
  const correction = montrerErreurs && diagnostiquer && complet ? diagnostiquer(choix as Choix[]) : null;

  function modifier(i: number, valeur: Choix) {
    setChoix((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  function valider() {
    if (!complet) return;
    onValider(choix as Choix[]);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_ETUDE_COMPLETE}
        blocDonnees={<BlocDonneesEtudeComplete exercice={exercice} />}
      />
      <p className="prompt-text">{consignePhase(exercice, "typeLimite")}</p>
      {exercice.exclusions.map((excl, i) => {
        const erronee = correction !== null && correction[i] === false;
        return (
          <div key={i} className="field-row">
            <span className="field-label field-label-minuscule">
              <Katex expression={formatLabelTypeLimiteLatex(excl.position)} block />
            </span>
            <span className="select-souligne-wrap">
              <select
                className={erronee ? "ce-select is-erronee" : "ce-select"}
                aria-label={`Type de limite en x=${excl.position}`}
                value={choix[i] ?? ""}
                onChange={(e) => modifier(i, e.target.value as Choix)}
              >
                <option value="" disabled>
                  Choisis…
                </option>
                <option value="infini">forme k/0 (limite infinie)</option>
                <option value="pointVide">forme 0/0</option>
              </select>
            </span>
          </div>
        );
      })}
      <CalculatriceScientifique />
      <PiedEcranFonctions
        aides={aidesEtude(exercice, "typeLimite")}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={false}
        texteIllisible=""
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        validation={validation}
      />
    </div>
  );
}
