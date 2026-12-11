import { useState } from "react";
import type { ExerciceMoyennePonderee } from "../core/moyennePonderee.types";
import type { ReponseQuotient } from "../moteur/verificationMoyennePonderee";
import { diagnostiquerQuotient } from "../moteur/verificationMoyennePonderee";
import { NIVEAU_AIDE_MAX_QUOTIENT } from "../moteur/sessionMoyennePonderee";
import { LABEL_MOYENNE_BARRE, PLACEHOLDER_QUOTIENT, consigneQuotient, texteAideQuotientNiveau1 } from "../ui/formatMoyennePonderee";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceMoyennePonderee;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseQuotient) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran "quotient" (commun aux 2 variantes) — toujours la phase terminale, pour les 2 variantes
 * (depuis le retrait de l'écran "conceptuel", `promptgen32modifications.md`, point 5). Les deux
 * sommes CONFIRMÉES à l'écran "sommes" sont rappelées dans le récapitulatif "Ce qu'on sait déjà"
 * (`RecapitulatifPanel`, câblé par `AppMoyennePonderee.tsx`/`AppExerciceSynthese.tsx` — jamais
 * resaisies ici, toujours la vraie valeur) ; un seul champ pour la moyenne $\bar{x}$ elle-même.
 */
export function EtapeQuotientMoyennePonderee({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");

  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerQuotient(exercice, texte) === "parse_error" ? messageIllisible("Moyenne non reconnue : écris un nombre (virgule ou point)", PLACEHOLDER_QUOTIENT) : null;
  const apresEchec = tentativesUtilisees > 0;
  const statut = apresEchec ? diagnostiquerQuotient(exercice, texte) : undefined;
  const aide1 = texteAideQuotientNiveau1();
  const consigne = consigneQuotient(exercice);

  return (
    <div>
      <p className="prompt-text">
        {consigne.avant}
        <Katex expression={consigne.latex} />
        {consigne.apres}
      </p>

      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="moyenne-quotient">
          Moyenne <Katex expression={`${LABEL_MOYENNE_BARRE} =`} />
        </label>
        <input
          id="moyenne-quotient"
          className={`text-input${apresEchec && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder={PLACEHOLDER_QUOTIENT}
          value={texte}
          onChange={(e) => setTexte(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p><TexteInsistance texte={aide1.texte} /></p>
          <Katex expression={aide1.latex} block />
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={NIVEAU_AIDE_MAX_QUOTIENT} onActiverAide={onActiverAide} />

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
