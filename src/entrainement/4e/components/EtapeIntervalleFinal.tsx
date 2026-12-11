import { useState } from "react";
import type { ExerciceBienaymeTchebychevNombreVersIntervalle, ExerciceBienaymeTchebychevPourcentVersIntervalle } from "../core/bienaymeTchebychev.types";
import { diagnostiquerIntervalleAttendu } from "../moteur/verificationBienaymeTchebychev";
import { PRECISION_INTERVALLE_FINAL, RAPPEL_ARRONDI_GARANTIE, texteAideIntervalleFinalNiveau1 } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice = ExerciceBienaymeTchebychevPourcentVersIntervalle | ExerciceBienaymeTchebychevNombreVersIntervalle;

interface Props {
  exercice: Exercice;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (borneInf: string, borneSup: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const MAX = 1;


/** Rôle "intervalle final" (v2Intervalle, v4Intervalle) — 2 champs indépendants, marqués en rouge
 * séparément (isole une erreur de signe sur une seule borne). Les bornes attendues sont toujours
 * ÉLARGIES vers l'extérieur (piège), déjà capturé par `borneInfAttendue`/`borneSupAttendue` (Couche
 * A), jamais par ce composant. */
export function EtapeIntervalleFinal({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [borneInf, setBorneInf] = useState("");
  const [borneSup, setBorneSup] = useState("");
  const complet = borneInf.trim() !== "" && borneSup.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null => {
    const st = diagnostiquerIntervalleAttendu(exercice, { borneInf, borneSup });
    return st.borneInf === "parse_error" || st.borneSup === "parse_error" ? messageIllisible("Borne non reconnue : écris chaque borne comme un nombre (virgule ou point)", "10 ou 27,5") : null;
  };
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerIntervalleAttendu(exercice, { borneInf, borneSup }) : undefined;

  return (
    <div>
      <p className="prompt-text">
        Quel est l'intervalle garanti (en {exercice.contexte.unite}) ? ({PRECISION_INTERVALLE_FINAL})
      </p>

      <div className="field-row">
        <div className="field">
          <label className="field-label" htmlFor="bienayme-intervalle-inf">
            Borne inférieure =
          </label>
          <input
            id="bienayme-intervalle-inf"
            className={`text-input${statut !== undefined && statut.borneInf !== "correct" ? " is-erronee" : ""}`}
            placeholder="ex : 10"
            value={borneInf}
            onChange={(e) => setBorneInf(normaliserSigneMoins(e.target.value))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="bienayme-intervalle-sup">
            Borne supérieure =
          </label>
          <input
            id="bienayme-intervalle-sup"
            className={`text-input${statut !== undefined && statut.borneSup !== "correct" ? " is-erronee" : ""}`}
            placeholder="ex : 30"
            value={borneSup}
            onChange={(e) => setBorneSup(normaliserSigneMoins(e.target.value))}
          />
        </div>
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideIntervalleFinalNiveau1().texte}</p>
          <Katex expression={texteAideIntervalleFinalNiveau1().latex} block />
          <p>{RAPPEL_ARRONDI_GARANTIE}</p>
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={MAX} onActiverAide={onActiverAide} />

        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider(borneInf, borneSup))}>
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
