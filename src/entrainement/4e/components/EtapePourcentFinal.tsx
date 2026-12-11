import { useState } from "react";
import type { ExerciceBienaymeTchebychevIntervalleVersNombre, ExerciceBienaymeTchebychevIntervalleVersPourcent } from "../core/bienaymeTchebychev.types";
import { diagnostiquerPourcent } from "../moteur/verificationBienaymeTchebychev";
import { RAPPEL_ARRONDI_GARANTIE, precisionPourcentFinal, texteAidePourcentNiveau1, texteAidePourcentNiveau2 } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice = ExerciceBienaymeTchebychevIntervalleVersPourcent | ExerciceBienaymeTchebychevIntervalleVersNombre;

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

/** Rôle "pourcentage minimal, écran final (V1) ou intermédiaire (V3)" — la différence entre les deux
 * (arrondi vers le bas pour V1, arrondi standard pour V3) est déjà capturée par la valeur de
 * `pourcentAttendu` elle-même (Couche A), jamais par ce composant. Rappelle le k déjà confirmé à
 * l'écran précédent. */
export function EtapePourcentFinal({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerPourcent(exercice, texte) === "parse_error" ? messageIllisible("Pourcentage non reconnu : écris un nombre (le signe % est facultatif)", "ex : 75") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerPourcent(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">Quel est le pourcentage minimal garanti ? ({precisionPourcentFinal(exercice.variante)})</p>

      <div className="field field-inline">
        <label className="field-label" htmlFor="bienayme-pourcent-final">
          % minimal =
        </label>
        <input
          id="bienayme-pourcent-final"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 75"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAidePourcentNiveau1().texte}</p>
          <Katex expression={texteAidePourcentNiveau1().latex} block />
          <p>{RAPPEL_ARRONDI_GARANTIE}</p>
          {niveauAide >= 2 && (
            <>
              <p>{texteAidePourcentNiveau2(exercice.kAttendu).texte}</p>
              <Katex expression={texteAidePourcentNiveau2(exercice.kAttendu).latex} block />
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
