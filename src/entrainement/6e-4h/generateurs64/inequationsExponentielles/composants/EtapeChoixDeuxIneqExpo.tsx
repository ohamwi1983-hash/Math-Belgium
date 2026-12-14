// Copie 6e (4h) de `6e-6h/components6e/EtapeChoixDeuxIneqExpo.tsx` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import { CONSIGNE_GENERALE } from "../ui/formatInequationsExponentielles";
import type { FragmentConsigne } from "../ui/formatInequationsExponentielles";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { AidesExpo, MESSAGES_ILLISIBLE_EXPO, MessageRetour, useTentativeLisible } from "../../../../6e-6h/components6e/RetourSaisieExpo";
import type { PropsRetourChamp } from "../../../../6e-6h/components6e/RetourSaisieExpo";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Option {
  id: string;
  label: string;
}

interface Props extends PropsRetourChamp<string> {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  optionGauche: Option;
  optionDroite: Option;
  /** Troisième option facultative (écrans de verdict : aucune solution / ℝ / à résoudre). */
  optionTroisieme?: Option;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (id: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à 2 boutons (`6gen10`) — réutilisé par bReconnaitre (∅/existe), cfReconnaitre
 * et ckConclure (ℝ/pas toujours vraie), dConstantSigne (positif/négatif) : 4 écrans de pure
 * RECONNAISSANCE catégorielle, jamais un `EnsembleReelGuide` à construire (voir
 * `core6e/inequationsExponentielles.types.ts` pour la décision de représentation). Labels
 * PARAMÉTRÉS par l'appelant (`optionGauche`/`optionDroite`) — chaque famille pose une question
 * différente, jamais le même texte de bouton. `App6gen10.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeChoixDeuxIneqExpo({ consigneEcran, enonceLatex, optionGauche, optionDroite, optionTroisieme, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, messageIllisible, cible}: Props) {
  const [choix, setChoix] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<string>();

  function valider() {
    if (choix === null) return;
    retour.tenter(choix, true, onValider);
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

      <div className="options-grid-compact">
        <button
          type="button"
          className={`btn ${choix === optionGauche.id ? "toggle-active" : ""} ${montrerErreurs && choix === optionGauche.id ? "is-erronee" : ""}`}
          onClick={() => setChoix(optionGauche.id)}
        >
          {optionGauche.label}
        </button>
        <button
          type="button"
          className={`btn ${choix === optionDroite.id ? "toggle-active" : ""} ${montrerErreurs && choix === optionDroite.id ? "is-erronee" : ""}`}
          onClick={() => setChoix(optionDroite.id)}
        >
          {optionDroite.label}
        </button>
        {optionTroisieme && (
          <button
            type="button"
            className={`btn ${choix === optionTroisieme.id ? "toggle-active" : ""} ${montrerErreurs && choix === optionTroisieme.id ? "is-erronee" : ""}`}
            onClick={() => setChoix(optionTroisieme.id)}
          >
            {optionTroisieme.label}
          </button>
        )}
      </div>

      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={choix === null} onClick={valider}>
          Valider
        </button>

        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}

    </div>
  );
}
