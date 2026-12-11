import { useState } from "react";
import type { ExerciceSynthese } from "../core/exerciceSynthese.types";
import { diagnostiquerBtIntervalle } from "../moteur/verificationExerciceSynthese";
import type { ReponseIntervalle } from "../moteur/verificationBienaymeTchebychev";
import { consigneBtIntervalle, texteAideBtIntervalleNiveau1, texteAideBtIntervalleNiveau2 } from "../ui/formatExerciceSynthese";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceSynthese;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseIntervalle) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const MAX = 2;


/**
 * Écran "btIntervalle" — "gen37 adaptée" (`kBT` toujours fixé à 2, jamais résolu) : l'élève calcule
 * l'intervalle $[\bar{x}-k\sigma\,;\,\bar{x}+k\sigma]$ à partir des $\bar{x}$/$\sigma$ déjà
 * CONFIRMÉS aux écrans "quotient"/"varianceEcartType" (rappelés dans le récapitulatif "Ce qu'on
 * sait déjà", `RecapitulatifPanel`, câblé par `AppExerciceSynthese.tsx` — jamais resaisis). 2
 * champs indépendants (isole une erreur de signe sur une seule borne).
 */
export function EtapeBtIntervalle({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [borneInf, setBorneInf] = useState("");
  const [borneSup, setBorneSup] = useState("");
  const complet = borneInf.trim() !== "" && borneSup.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null => {
    const st = diagnostiquerBtIntervalle(exercice, { borneInf, borneSup });
    return st.borneInf === "parse_error" || st.borneSup === "parse_error" ? messageIllisible("Borne non reconnue : écris chaque borne comme un nombre (virgule ou point)", "12 ou 27,5") : null;
  };
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerBtIntervalle(exercice, { borneInf, borneSup }) : undefined;

  return (
    <div>
      <p className="prompt-text">{consigneBtIntervalle(exercice)}</p>

      <div className="field-row">
        <div className="field">
          <label className="field-label" htmlFor="synthese-bt-intervalle-inf">
            Borne inférieure =
          </label>
          <input
            id="synthese-bt-intervalle-inf"
            className={`text-input${statut !== undefined && statut.borneInf !== "correct" ? " is-erronee" : ""}`}
            placeholder="ex : 12"
            value={borneInf}
            onChange={(e) => setBorneInf(normaliserSigneMoins(e.target.value))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="synthese-bt-intervalle-sup">
            Borne supérieure =
          </label>
          <input
            id="synthese-bt-intervalle-sup"
            className={`text-input${statut !== undefined && statut.borneSup !== "correct" ? " is-erronee" : ""}`}
            placeholder="ex : 30"
            value={borneSup}
            onChange={(e) => setBorneSup(normaliserSigneMoins(e.target.value))}
          />
        </div>
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideBtIntervalleNiveau1().texte}</p>
          <Katex expression={texteAideBtIntervalleNiveau1().latex} block />
        </div>
      )}
      {niveauAide >= 2 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideBtIntervalleNiveau2(exercice).texte}</p>
          <Katex expression={texteAideBtIntervalleNiveau2(exercice).latex} block />
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={MAX} onActiverAide={onActiverAide} />

        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ borneInf, borneSup }))}>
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
