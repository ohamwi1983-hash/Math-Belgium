import { useState } from "react";
import type {
  ExerciceBienaymeTchebychevIntervalleVersSigma,
  ExerciceBienaymeTchebychevNombreVersIntervalle,
  ExerciceBienaymeTchebychevNombreVersSigma,
  ExerciceBienaymeTchebychevPourcentVersIntervalle,
} from "../core/bienaymeTchebychev.types";
import { diagnostiquerK } from "../moteur/verificationBienaymeTchebychev";
import { LABEL_K, RAPPEL_ARRONDI_GARANTIE, precisionKDepuisPourcent, texteAideKDepuisPourcentNiveau1, texteAideKDepuisPourcentNiveau2 } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice =
  | ExerciceBienaymeTchebychevPourcentVersIntervalle
  | ExerciceBienaymeTchebychevNombreVersIntervalle
  | ExerciceBienaymeTchebychevIntervalleVersSigma
  | ExerciceBienaymeTchebychevNombreVersSigma;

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

/** Pourcentage à substituer dans l'aide niveau 2 — soit la donnée directe `pourcentDonne` (V2/V5),
 * soit la valeur CONFIRMÉE à l'écran précédent `pourcentAttendu0` (V4/V7). Discrimination par
 * `switch` sur `variante` (jamais un `in`/`??` en cascade, qui ne narrowe pas correctement l'union
 * après une variable intermédiaire). */
function pourcentAffichePour(exercice: Exercice): number {
  switch (exercice.variante) {
    case "pourcentVersIntervalle":
    case "intervalleVersSigma":
      return exercice.pourcentDonne;
    case "nombreVersIntervalle":
    case "nombreVersSigma":
      return exercice.pourcentAttendu0;
  }
}

/** Rôle "k depuis un pourcentage donné" (v2K, v4K, v5K, v7K) — le pourcentage est soit une
 * DONNÉE directe de l'énoncé (V2/V5, `pourcentDonne`, déjà affiché dans l'énoncé), soit une valeur
 * CONFIRMÉE à l'écran précédent (V4/V7, `pourcentAttendu0`, listée dans le récapitulatif "Ce
 * qu'on sait déjà" au niveau de l'App plutôt que rappelée ici). */
export function EtapeKDepuisPourcent({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerK(exercice, texte) === "parse_error" ? messageIllisible("Nombre non reconnu : écris k comme un nombre (virgule ou point)", "ex : 2,5") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerK(exercice, texte) : undefined;

  const pourcentAffiche = pourcentAffichePour(exercice);

  return (
    <div>
      <p className="prompt-text">
        Détermine <Katex expression={LABEL_K} /> pour ce pourcentage minimal ({precisionKDepuisPourcent(exercice.variante)}).
      </p>

      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="bienayme-k-pourcent">
          <Katex expression={`${LABEL_K} \\approx`} />
        </label>
        <input
          id="bienayme-k-pourcent"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 2,5"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p>{texteAideKDepuisPourcentNiveau1().texte}</p>
          <Katex expression={texteAideKDepuisPourcentNiveau1().latex} block />
          {(exercice.variante === "pourcentVersIntervalle" || exercice.variante === "nombreVersIntervalle") && <p>{RAPPEL_ARRONDI_GARANTIE}</p>}
          {niveauAide >= 2 && (
            <>
              <p>{texteAideKDepuisPourcentNiveau2(pourcentAffiche).texte}</p>
              <Katex expression={texteAideKDepuisPourcentNiveau2(pourcentAffiche).latex} block />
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
