import { useState } from "react";
import type { ExerciceBienaymeTchebychevIntervalleVersSigma, ExerciceBienaymeTchebychevNombreVersSigma } from "../core/bienaymeTchebychev.types";
import { diagnostiquerSigma } from "../moteur/verificationBienaymeTchebychev";
import { LABEL_SIGMA, PRECISION_UNITE, texteAideSigmaNiveau1, texteAideSigmaNiveau2 } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice = ExerciceBienaymeTchebychevIntervalleVersSigma | ExerciceBienaymeTchebychevNombreVersSigma;

interface Props {
  exercice: Exercice;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const MAX = 2;

/** Rôle "σ retrouvé" (v5Sigma, v7Sigma) — dernier écran, arrondi standard (pas de piège). k (et le
 * pourcentage écran 0 pour V7) sont listés dans le récapitulatif "Ce qu'on sait déjà" au niveau de
 * l'App. */
export function EtapeSigmaFinal({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerSigma(exercice, texte) === "parse_error" ? messageIllisible("Écart-type non reconnu : écris un nombre (virgule ou point)", "ex : 8") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerSigma(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">
        Quel est l'écart-type <Katex expression={LABEL_SIGMA} /> (en {exercice.contexte.unite}) ? ({PRECISION_UNITE})
      </p>

      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="bienayme-sigma-final">
          <Katex expression={`${LABEL_SIGMA} =`} />
        </label>
        <input
          id="bienayme-sigma-final"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 8"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideSigmaNiveau1().texte}</p>
          <Katex expression={texteAideSigmaNiveau1().latex} block />
          {niveauAide >= 2 && (
            <>
              <p>{texteAideSigmaNiveau2(exercice).texte}</p>
              <Katex expression={texteAideSigmaNiveau2(exercice).latex} block />
            </>
          )}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={MAX} onActiverAide={onActiverAide} />

        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider(texte))}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : tentativesUtilisees > 0 && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
