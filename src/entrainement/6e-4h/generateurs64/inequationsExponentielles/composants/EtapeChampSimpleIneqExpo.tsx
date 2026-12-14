// Copie 6e (4h) de `6e-6h/components6e/EtapeChampSimpleIneqExpo.tsx` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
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

interface Props extends PropsRetourChamp {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  placeholder: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à un seul champ texte libre (`6gen10`) — réutilisé par aReconnaitre,
 * ckRegrouper, eRegrouper. Réplique la STRUCTURE de `EtapeChampEquExpo.tsx` (6gen9) — jamais
 * réutilisé directement (sa `CONSIGNE_GENERALE` importée est câblée sur "Résous l'équation
 * suivante :", pas "l'inéquation" — dupliqué localement plutôt que paramétré, trop petit pour
 * justifier un 5e paramètre juste pour ce texte). `App6gen10.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeChampSimpleIneqExpo({ consigneEcran, enonceLatex, placeholder, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, lire, messageIllisible, cible}: Props) {
  const [texte, setTexte] = useState("");
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<string>();

  function valider() {
    if (texte.trim() === "") return;
    retour.tenter(texte, tousLisibles(lire, [texte]), onValider);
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
        <input type="text" className={`text-input ${montrerErreurs && texte === retour.soumise ? "is-erronee" : ""}`} value={texte} placeholder={placeholder} onChange={(e) => setTexte(e.target.value)} />
      </div>
      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={texte.trim() === ""} onClick={valider}>
          Valider
        </button>
        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
