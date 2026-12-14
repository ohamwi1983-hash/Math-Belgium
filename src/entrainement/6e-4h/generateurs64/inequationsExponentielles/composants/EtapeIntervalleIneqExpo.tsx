// Copie 6e (4h) de `6e-6h/components6e/EtapeIntervalleIneqExpo.tsx` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { EnsembleReelGuide } from "../../../../6e-6h/core6e/ensembleReel.types";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import { CONSIGNE_GENERALE } from "../ui/formatInequationsExponentielles";
import type { FragmentConsigne } from "../ui/formatInequationsExponentielles";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnsembleReelGuideBuilder } from "../../../../6e-6h/components6e/EnsembleReelGuideBuilder";
import { evaluerValeurExponentielle } from "../../../../6e-6h/moteur6e/expressionExponentielle";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { AidesExpo, MESSAGES_ILLISIBLE_EXPO, MessageRetour, useTentativeLisible } from "../../../../6e-6h/components6e/RetourSaisieExpo";
import type { PropsRetourChamp } from "../../../../6e-6h/components6e/RetourSaisieExpo";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Props extends PropsRetourChamp<EnsembleReelGuide> {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: EnsembleReelGuide) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE "construis l'ensemble-solution" (`6gen10`) — réutilisé par aResoudre,
 * dConstantResoudre, dVariableTableau, eResoudre : les 4 écrans dont la réponse est un
 * `EnsembleReelGuide` (jamais ∅ ni ℝ, voir `core6e/inequationsExponentielles.types.ts` — ces 2
 * statuts ont chacun leur propre écran de reconnaissance CATÉGORIELLE, jamais celui-ci). Même
 * composant partagé `EnsembleReelGuideBuilder` que 6gen1/6gen3/6gen7. `App6gen10.tsx` doit le
 * rendre avec `key={phase}`.
 */
export function EtapeIntervalleIneqExpo({ consigneEcran, enonceLatex, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, messageIllisible, cible}: Props) {
  const [reponse, setReponse] = useState<EnsembleReelGuide | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<EnsembleReelGuide>();

  function valider() {
    if (reponse === null) return;
    retour.tenter(reponse, true, onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={enonceLatex} block />
          </div>
        }
      />
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>

      <EnsembleReelGuideBuilder onChange={setReponse} label="S =" erronee={montrerErreurs && reponse === retour.soumise} parseurNombre={evaluerValeurExponentielle} />

      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={reponse === null} onClick={valider}>
          Valider
        </button>

        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}

    </div>
  );
}
