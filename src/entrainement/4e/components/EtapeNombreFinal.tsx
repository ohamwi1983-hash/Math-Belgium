import { useState } from "react";
import type { ExerciceBienaymeTchebychevIntervalleVersNombre } from "../core/bienaymeTchebychev.types";
import { diagnostiquerNombre } from "../moteur/verificationBienaymeTchebychev";
import { PRECISION_NOMBRE_MINIMAL } from "../ui/formatBienaymeTchebychev";
import { formatMessageErreur } from "../ui/messageErreur";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceBienaymeTchebychevIntervalleVersNombre;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (texte: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Rôle "nombre minimal d'individus" (v3Nombre, dernier écran de V3) — AUCUNE aide (même convention
 * "max=0 → pas de bouton" que l'écran "résolution" de "Colinéarité"/"Orthogonalité"). Rappelle k et
 * le pourcentage déjà confirmés aux 2 écrans précédents. */
export function EtapeNombreFinal({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerNombre(exercice, texte) === "parse_error" ? messageIllisible("Nombre non reconnu : écris un nombre entier", "ex : 42") : null;
  const statut = complet && tentativesUtilisees > 0 ? diagnostiquerNombre(exercice, texte) : undefined;

  return (
    <div>
      <p className="prompt-text">Quel est le nombre minimal d'individus garanti ? ({PRECISION_NOMBRE_MINIMAL})</p>

      <div className="field field-inline">
        <label className="field-label" htmlFor="bienayme-nombre-final">
          Nombre minimal =
        </label>
        <input
          id="bienayme-nombre-final"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder="ex : 42"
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
