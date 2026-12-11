import { useState } from "react";
import type { ExerciceCaracteristiquesAlgebriques, ReponseSeparation } from "../core/caracteristiquesAlgebriques.types";
import { diagnostiquerSeparationNiveau1 } from "../moteur/verificationCaracteristiquesAlgebriques";
import { NIVEAU_AIDE_MAX_SEPARATION } from "../moteur/sessionCaracteristiquesAlgebriques";
import { formatEquationRechercheZerosLatex, placeholdersSeparation, texteAideSeparation } from "../ui/formatCaracteristiquesAlgebriques";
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
  onValider: (reponse: ReponseSeparation) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Étape "séparation" (spec section 4, point 5) — `valeur_absolue`/`carre` uniquement (jamais
 * atteinte pour les 4 autres familles, voir `necessiteSeparation`). Deux champs ENTIÈREMENT LIBRES
 * (`prompt-corrections-ecrans-zeros.md`, point 4 — retire les anciens labels pré-remplis `P1 = -4`/
 * `-P1 = -4`, qui révélaient la réponse attendue) : l'élève écrit chaque équation complète
 * lui-même, sur trois lignes — champ / "ou" / champ — plutôt que deux champs juxtaposés avec un
 * label spoiler. Soumis ENSEMBLE, en une seule tentative (même principe "tout ou rien" que le reste
 * du projet pour un écran à plusieurs champs, ex. la grille de l'exercice 5). L'équation isolée
 * confirmée à l'étape précédente (point 2) n'est plus rappelée ici via un bloc "état actuel"
 * isolé : elle apparaît désormais dans le récapitulatif "Ce qu'on sait déjà" (`RecapitulatifPanel`,
 * `calculerRecapitulatifCaracteristiquesAlgebriques`) affiché en haut de chaque écran par
 * `AppCaracteristiquesAlgebriques.tsx`.
 */
export function EtapeSeparation({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation }: Props) {
  const [equation1, setEquation1] = useState("");
  const [equation2, setEquation2] = useState("");
  const complet = equation1.trim() !== "" && equation2.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    exercice.niveau === "niveau1" && diagnostiquerSeparationNiveau1(exercice, { equation1, equation2 }) === "parse_error" ? messageIllisible("Équation non reconnue : écris les deux membres séparés par le signe =, avec les signes du clavier (vérifie les parenthèses)", placeholder1) : null;
  const statut =
    tentativesUtilisees > 0 && exercice.niveau === "niveau1"
      ? diagnostiquerSeparationNiveau1(exercice, { equation1, equation2 })
      : undefined;
  const erronee = tentativesUtilisees > 0 && statut !== "correct";
  const [placeholder1, placeholder2] = placeholdersSeparation(exercice.famille);

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formatEquationRechercheZerosLatex(exercice)} block />
      </div>
      <p className="prompt-text">Sépare l'équation isolée en deux équations.</p>
      <ApercuExpressionLatex texte={equation1} />
      <div className="field field-inline">
        <input
          className={`text-input${erronee ? " is-erronee" : ""}`}
          value={equation1}
          onChange={(e) => setEquation1(e.target.value)}
          placeholder={placeholder1}
          aria-label="Première équation"
        />
      </div>
      <p className="prompt-connecteur">ou</p>
      <ApercuExpressionLatex texte={equation2} />
      <div className="field field-inline">
        <input
          className={`text-input${erronee ? " is-erronee" : ""}`}
          value={equation2}
          onChange={(e) => setEquation2(e.target.value)}
          placeholder={placeholder2}
          aria-label="Seconde équation"
        />
      </div>
      {niveauAide > 0 && (
        <div className="triangle-quelconque-aide">
          <p><TexteInsistance texte={texteAideSeparation(exercice.famille)} /></p>
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={NIVEAU_AIDE_MAX_SEPARATION} onActiverAide={onActiverAide} />
        <button
          type="button"
          className="btn btn-primary"
          disabled={!complet}
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ equation1, equation2 }))}
        >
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
