import { useState } from "react";
import type { ExerciceBienaymeTchebychevIntervalleVersXBar, ExerciceBienaymeTchebychevNombreVersXBar } from "../core/bienaymeTchebychev.types";
import { diagnostiquerXBar } from "../moteur/verificationBienaymeTchebychev";
import { LABEL_XBAR, texteAideXBarNiveau1, texteAideXBarNiveau2 } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice = ExerciceBienaymeTchebychevIntervalleVersXBar | ExerciceBienaymeTchebychevNombreVersXBar;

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

/** Rôle "x̄ retrouvé" (v6XBar, v8XBar) — dernier écran, sans écran k avant lui : l'intervalle de
 * Bienaymé-Tchebychev [x̄ − kσ ; x̄ + kσ] est symétrique, x̄ se lit donc en son centre (valeur exacte,
 * aucun arrondi). Seul écran des variantes V6 et V8. */
export function EtapeXBarFinal({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerXBar(exercice, texte) === "parse_error" ? messageIllisible("Moyenne non reconnue : écris un nombre (virgule ou point)", "ex : 172") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerXBar(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">
        Quelle est la moyenne <Katex expression={LABEL_XBAR} /> (en {exercice.contexte.unite}) ? (valeur exacte)
      </p>

      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="bienayme-xbar-final">
          <Katex expression={`${LABEL_XBAR} =`} />
        </label>
        <input
          id="bienayme-xbar-final"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 172"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideXBarNiveau1().texte}</p>
          <Katex expression={texteAideXBarNiveau1().latex} block />
          {niveauAide >= 2 && (
            <>
              <p>{texteAideXBarNiveau2(exercice).texte}</p>
              <Katex expression={texteAideXBarNiveau2(exercice).latex} block />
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
