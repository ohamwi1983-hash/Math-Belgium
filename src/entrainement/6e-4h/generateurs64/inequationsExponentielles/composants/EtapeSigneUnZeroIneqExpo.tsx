// Copie 6e (4h) de `6e-6h/components6e/EtapeSigneUnZeroIneqExpo.tsx` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { DirectionSigne } from "../../../../6e-6h/core6e/inequationsExponentielles.types";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { ReponseSigneUnZero } from "../moteur/verificationInequationsExponentielles";
import { CONSIGNE_GENERALE } from "../ui/formatInequationsExponentielles";
import type { FragmentConsigne } from "../ui/formatInequationsExponentielles";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { AidesExpo, MESSAGES_ILLISIBLE_EXPO, MessageRetour, tousLisibles, useTentativeLisible } from "../../../../6e-6h/components6e/RetourSaisieExpo";
import type { PropsRetourChamp } from "../../../../6e-6h/components6e/RetourSaisieExpo";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Props extends PropsRetourChamp<ReponseSigneUnZero> {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseSigneUnZero) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE "zéro + direction du signe" (famille D, sous-type variable, écrans 1 et 2) —
 * un champ numérique (le zéro) + un choix binaire (le sens du changement de signe, lu de gauche à
 * droite). `App6gen10.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeSigneUnZeroIneqExpo({ consigneEcran, enonceLatex, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, lire, messageIllisible, cible}: Props) {
  const [zeroTexte, setZeroTexte] = useState("");
  const [sens, setSens] = useState<DirectionSigne | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<ReponseSigneUnZero>();
  const complet = zeroTexte.trim() !== "" && sens !== null;

  function valider() {
    if (!complet) return;
    retour.tenter({ zeroTexte, sens: sens as DirectionSigne }, tousLisibles(lire, [zeroTexte]), onValider);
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

      <div className="field">
        <label className="field-label field-label-minuscule">Zéro du facteur, x =</label>
        <input type="text" className={`text-input ${montrerErreurs && zeroTexte === retour.soumise?.zeroTexte ? "is-erronee" : ""}`} value={zeroTexte} placeholder="ex : 3/2" onChange={(e) => setZeroTexte(e.target.value)} />
      </div>

      <div className="options-grid-compact">
        <button
          type="button"
          className={`btn ${sens === "negatif_puis_positif" ? "toggle-active" : ""} ${montrerErreurs && sens === "negatif_puis_positif" ? "is-erronee" : ""}`}
          onClick={() => setSens("negatif_puis_positif")}
        >
          Négatif avant, positif après
        </button>
        <button
          type="button"
          className={`btn ${sens === "positif_puis_negatif" ? "toggle-active" : ""} ${montrerErreurs && sens === "positif_puis_negatif" ? "is-erronee" : ""}`}
          onClick={() => setSens("positif_puis_negatif")}
        >
          Positif avant, négatif après
        </button>
      </div>

      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>

        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}

    </div>
  );
}
