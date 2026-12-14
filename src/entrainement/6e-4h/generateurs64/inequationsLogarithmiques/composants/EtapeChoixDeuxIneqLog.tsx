// Copie 6e (4h) de `6e-6h/components6e/EtapeChoixDeuxIneqLog.tsx` (64gen6Log ← 6gen15, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import { CONSIGNE_GENERALE } from "../ui/formatInequationsLogarithmiques";
import type { FragmentConsigne } from "../ui/formatInequationsLogarithmiques";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Option {
  id: string;
  label: string;
}

interface Props {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  optionGauche: Option;
  optionDroite: Option;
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
 * Écran GÉNÉRIQUE à 2 boutons (`6gen15`) — réutilisé par eReconnaitre (∅/existe). Labels
 * PARAMÉTRÉS par l'appelant. `.btn.toggle-active`, jamais `.btn-primary` (réservé à "Valider") —
 * voir CLAUDE.md. `App6gen15.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeChoixDeuxIneqLog({ consigneEcran, enonceLatex, optionGauche, optionDroite, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation}: Props) {
  const [choix, setChoix] = useState<string | null>(null);
  /** Dernier choix SOUMIS — seul ce choix est marqué en rouge, et seulement tant qu'il reste
   * sélectionné (audit 6e ch. 3, point 4 : la nouvelle sélection passait en rouge avant même d'être
   * validée). */
  const [choixSoumis, setChoixSoumis] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const estRefuse = (id: string) => montrerErreurs && choixSoumis === id && choix === id;

  function valider() {
    if (choix === null) return;
    setChoixSoumis(choix);
    onValider(choix);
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
          className={`btn ${choix === optionGauche.id ? "toggle-active" : ""} ${estRefuse(optionGauche.id) ? "is-erronee" : ""}`}
          onClick={() => setChoix(optionGauche.id)}
        >
          {optionGauche.label}
        </button>
        <button
          type="button"
          className={`btn ${choix === optionDroite.id ? "toggle-active" : ""} ${estRefuse(optionDroite.id) ? "is-erronee" : ""}`}
          onClick={() => setChoix(optionDroite.id)}
        >
          {optionDroite.label}
        </button>
      </div>

      {niveauAide >= 1 && (
        <div className="aide-5e">
          <p><TexteInsistance texte={aideNiveau1.texte} /></p>
          {aideNiveau1.latex && <Katex expression={aideNiveau1.latex} block />}
          {niveauAide >= 2 && (
            <>
              <p><TexteInsistance texte={aideNiveau2.texte} /></p>
              {aideNiveau2.latex && <Katex expression={aideNiveau2.latex} block />}
            </>
          )}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={choix === null} onClick={valider}>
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
