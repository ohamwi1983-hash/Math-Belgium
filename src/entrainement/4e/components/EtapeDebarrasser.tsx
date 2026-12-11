import { useState } from "react";
import type { ExerciceCaracteristiquesAlgebriques } from "../core/caracteristiquesAlgebriques.types";
import { diagnostiquerDebarrasserNiveau1 } from "../moteur/verificationCaracteristiquesAlgebriques";
import { NIVEAU_AIDE_MAX_DEBARRASSER } from "../moteur/sessionCaracteristiquesAlgebriques";
import { formatEquationRechercheZerosLatex, instructionDebarrasser, placeholderDebarrasser, texteAideDebarrasser } from "../ui/formatCaracteristiquesAlgebriques";
import { BoutonAide } from "./BoutonAide";
import { formatMessageErreur } from "../ui/messageErreur";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceCaracteristiquesAlgebriques;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Étape "se débarrasser de..." (`prompt-3-ameliorations-finales.md`, point 2) — `inverse`/
 * `racine_carree`/`racine_cubique`/`cube` uniquement (miroir de `EtapeSeparation.tsx` pour les 2
 * autres familles, voir `necessiteDebarrasser`). Un seul champ libre, l'instruction adaptée à
 * l'opération réellement nécessaire (`instructionDebarrasser`) — jamais un texte générique.
 * L'équation isolée confirmée à l'étape précédente n'est plus rappelée ici via un bloc "état
 * actuel" isolé : elle apparaît désormais dans le récapitulatif "Ce qu'on sait déjà"
 * (`RecapitulatifPanel`, `calculerRecapitulatifCaracteristiquesAlgebriques`) affiché en haut de
 * chaque écran par `AppCaracteristiquesAlgebriques.tsx`.
 */
export function EtapeDebarrasser({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation }: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    exercice.niveau === "niveau1" && diagnostiquerDebarrasserNiveau1(exercice, texte) === "parse_error" ? messageIllisible("Équation non reconnue : écris les deux membres séparés par le signe =, avec les signes du clavier (vérifie les parenthèses)", placeholderDebarrasser(exercice.famille)) : null;
  const statut =
    tentativesUtilisees > 0 && exercice.niveau === "niveau1" ? diagnostiquerDebarrasserNiveau1(exercice, texte) : undefined;
  const erronee = tentativesUtilisees > 0 && statut !== "correct";

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formatEquationRechercheZerosLatex(exercice)} block />
      </div>
      <p className="prompt-text">{instructionDebarrasser(exercice.famille)}</p>
      <ApercuExpressionLatex texte={texte} />
      <div className="field field-inline">
        <input
          className={`text-input${erronee ? " is-erronee" : ""}`}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder={placeholderDebarrasser(exercice.famille)}
          aria-label="Équation simplifiée"
        />
      </div>
      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p><TexteInsistance texte={texteAideDebarrasser(exercice.famille)} /></p>
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={NIVEAU_AIDE_MAX_DEBARRASSER} onActiverAide={onActiverAide} />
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
