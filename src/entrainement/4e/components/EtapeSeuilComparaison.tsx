import { useState } from "react";
import type { ExerciceComparaisonSeries, QuestionSeuil } from "../core/comparaisonSeries.types";
import { diagnostiquerSeuil } from "../moteur/verificationComparaisonSeries";
import { niveauAideMax } from "../moteur/sessionComparaisonSeries";
import { segmentsAideSeuilNiveau1, segmentsAideSeuilNiveau2, segmentsConsigneSeuil } from "../ui/formatComparaisonSeries";
import { formatMessageErreur } from "../ui/messageErreur";
import { SegmentsInline } from "./SegmentsInline";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceComparaisonSeries;
  question: QuestionSeuil;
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

/** Question "lecture à un seuil / tranche" — un seul champ numérique, statut à 3 valeurs (`correct`/
 * `not_equivalent`/`parse_error`). Compatible variantes "tableaux"/"graphique" uniquement. Le bloc
 * de données (identique sur les 4 types de question) est centralisé dans `blocDonnees`
 * (`EnTeteExercice`, voir `AppComparaisonSeries`) — plus rendu ici. */
export function EtapeSeuilComparaison({ exercice, question, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const maxAide = niveauAideMax();
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerSeuil(question, texte) === "parse_error" ? messageIllisible("Nombre non reconnu : écris un nombre (virgule ou point)", "ex : 7") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerSeuil(question, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">
        <SegmentsInline segments={segmentsConsigneSeuil(question, exercice)} />
      </p>

      <div className="field field-inline">
        <label className="field-label" htmlFor="comparaison-series-seuil">
          Réponse =
        </label>
        <input
          id="comparaison-series-seuil"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 7"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p>
            <SegmentsInline segments={segmentsAideSeuilNiveau1(exercice)} />
          </p>
          {niveauAide >= 2 && (
            <p>
              <SegmentsInline segments={segmentsAideSeuilNiveau2(question, exercice)} />
            </p>
          )}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={maxAide} onActiverAide={onActiverAide} />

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
