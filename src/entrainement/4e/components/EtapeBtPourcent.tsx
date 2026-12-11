import { useState } from "react";
import type { ExerciceSynthese } from "../core/exerciceSynthese.types";
import { diagnostiquerBtPourcent } from "../moteur/verificationExerciceSynthese";
import { consigneBtPourcent, texteAideBtPourcentNiveau1 } from "../ui/formatExerciceSynthese";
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
  onValider: (texte: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const MAX = 1;

/**
 * Écran "btPourcent" (dernier écran de la séquence, "gen37 adaptée") — un seul champ, le
 * pourcentage minimal garanti $1-1/k^2$, toujours exactement 75 pour $k=2$. L'intervalle CONFIRMÉ
 * à l'écran précédent est rappelé dans le récapitulatif "Ce qu'on sait déjà" (`RecapitulatifPanel`,
 * câblé par `AppExerciceSynthese.tsx`), jamais resaisi.
 */
export function EtapeBtPourcent({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerBtPourcent(exercice, texte) === "parse_error" ? messageIllisible("Pourcentage non reconnu : écris un nombre (le signe % est facultatif)", "ex : 60") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerBtPourcent(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">{consigneBtPourcent()}</p>

      <div className="field field-inline">
        <label className="field-label" htmlFor="synthese-bt-pourcent">
          % minimal =
        </label>
        <input
          id="synthese-bt-pourcent"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 60"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideBtPourcentNiveau1(exercice).texte}</p>
          <Katex expression={texteAideBtPourcentNiveau1(exercice).latex} block />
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
