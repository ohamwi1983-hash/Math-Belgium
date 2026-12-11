import { useState } from "react";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import type { ExerciceFormeCanoniqueFonctionReference, ReponseCanoniqueFR } from "../core/formeCanoniqueFonctionsReference.types";
import { diagnostiquerCanoniqueFR } from "../moteur/verificationFormeCanoniqueFonctionsReference";
import { formatFormeDepartLatex } from "../ui/formatFormeCanoniqueFonctionsReference";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceFormeCanoniqueFonctionReference;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (reponse: ReponseCanoniqueFR) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const EXEMPLE: Record<ExerciceFormeCanoniqueFonctionReference["famille"], string> = {
  carre: "ex : 2(x-3)^2-1",
  cube: "ex : -8(x+2)^3",
  racine_carree: "ex : 2sqrt(x-1)",
  racine_cubique: "ex : -2cbrt(x+1)",
  inverse: "ex : 3/(x-1)+2",
  valeur_absolue: "ex : 3|x-2|",
};

/** Étape 1 (section 2 de la spec) : l'élève transforme la forme de départ en forme canonique
 * (vérification structurelle + algébrique, comme pour "Forme canonique et transformations" —
 * chapitre 1). Pas de graphe ici : le graphe n'apparaît qu'à partir de l'étape suivante (EH/CH/SOY),
 * une fois la famille reconnue et confirmée. */
export function EtapeCanoniqueFR({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [formeCanonique, setFormeCanonique] = useState("");
  const complet = formeCanonique.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerCanoniqueFR(exercice, { formeCanonique }) === "parse_error" ? messageIllisible("Expression non reconnue : écris la fonction avec x et les signes du clavier (vérifie les parenthèses)", EXEMPLE[exercice.famille]) : null;
  const statut = tentativesUtilisees > 0 ? diagnostiquerCanoniqueFR(exercice, { formeCanonique }) : undefined;

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formatFormeDepartLatex(exercice)} block />
      </div>
      <p className="prompt-text">Simplifie cette expression pour obtenir la forme canonique.</p>
      <ApercuExpressionLatex texte={formeCanonique} label="f(x) =" />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule" htmlFor="canonique-fr-forme">
          f(x) =
        </label>
        <input
          id="canonique-fr-forme"
          className={`text-input${statut !== undefined && statut !== "correct" ? " is-erronee" : ""}`}
          placeholder={EXEMPLE[exercice.famille]}
          value={formeCanonique}
          onChange={(e) => setFormeCanonique(e.target.value)}
        />
      </div>
      {!validation && (
        <>
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ formeCanonique }))}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : statut !== undefined && statut !== "correct" && (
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
