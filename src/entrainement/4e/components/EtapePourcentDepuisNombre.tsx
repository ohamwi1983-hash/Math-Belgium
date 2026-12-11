import { useState } from "react";
import type { ExerciceBienaymeTchebychevNombreVersIntervalle, ExerciceBienaymeTchebychevNombreVersSigma } from "../core/bienaymeTchebychev.types";
import { diagnostiquerPourcentDepuisNombre } from "../moteur/verificationBienaymeTchebychev";
import { precisionPourcentDepuisNombre } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

type Exercice = ExerciceBienaymeTchebychevNombreVersIntervalle | ExerciceBienaymeTchebychevNombreVersSigma;

interface Props {
  exercice: Exercice;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (texte: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Rôle "pourcentage minimal depuis un nombre d'individus donné" (v4Pourcent0, v7Pourcent0) —
 * toujours le PREMIER écran de sa variante (n et le nombre minimal sont déjà dans
 * l'énoncé), AUCUNE aide (même convention "max=0 → pas de bouton"). */
export function EtapePourcentDepuisNombre({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerPourcentDepuisNombre(exercice, texte) === "parse_error" ? messageIllisible("Pourcentage non reconnu : écris un nombre (le signe % est facultatif)", "ex : 75,5") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerPourcentDepuisNombre(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">Quel est le pourcentage minimal correspondant à ce nombre d'individus ? ({precisionPourcentDepuisNombre(exercice.variante)})</p>

      <div className="field field-inline">
        <label className="field-label" htmlFor="bienayme-pourcent-depuis-nombre">
          % minimal =
        </label>
        <input
          id="bienayme-pourcent-depuis-nombre"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 75,5"
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {!validation && (
        <>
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
