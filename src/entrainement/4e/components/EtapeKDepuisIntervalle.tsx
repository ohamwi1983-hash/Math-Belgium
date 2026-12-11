import { useState } from "react";
import type { ExerciceBienaymeTchebychevIntervalleVersNombre, ExerciceBienaymeTchebychevIntervalleVersPourcent } from "../core/bienaymeTchebychev.types";
import { diagnostiquerK } from "../moteur/verificationBienaymeTchebychev";
import { LABEL_K, PRECISION_K_PAR_DEFAUT, RAPPEL_ARRONDI_GARANTIE, texteAideKDepuisIntervalleNiveau1, texteAideKDepuisIntervalleNiveau2 } from "../ui/formatBienaymeTchebychev";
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

/** Rôle "k depuis un intervalle donné" (v1K, v3K) — toujours le premier écran de sa variante, jamais
 * de bloc "état actuel" (rien n'est encore confirmé). */
export function EtapeKDepuisIntervalle({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerK(exercice, texte) === "parse_error" ? messageIllisible("Nombre non reconnu : écris k comme un nombre (virgule ou point)", "ex : 2,5") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerK(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">
        Détermine <Katex expression={LABEL_K} /> pour cet intervalle ({PRECISION_K_PAR_DEFAUT}).
      </p>

      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="bienayme-k-intervalle">
          <Katex expression={`${LABEL_K} \\approx`} />
        </label>
        <input
          id="bienayme-k-intervalle"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 2,5"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideKDepuisIntervalleNiveau1().texte}</p>
          <Katex expression={texteAideKDepuisIntervalleNiveau1().latex} block />
          <p>{RAPPEL_ARRONDI_GARANTIE}</p>
          {niveauAide >= 2 && (
            <>
              <p>{texteAideKDepuisIntervalleNiveau2(exercice).texte}</p>
              <Katex expression={texteAideKDepuisIntervalleNiveau2(exercice).latex} block />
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
