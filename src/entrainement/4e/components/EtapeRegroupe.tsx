import { useState } from "react";
import type { ExerciceCaracteristiquesAlgebriques } from "../core/caracteristiquesAlgebriques.types";
import { diagnostiquerRegroupe } from "../moteur/verificationCaracteristiquesAlgebriques";
import { formatEquationRechercheZerosLatex, instructionRegroupe, placeholderRegroupe } from "../ui/formatCaracteristiquesAlgebriques";
import { formatMessageErreur } from "../ui/messageErreur";
import { ApercuExpressionLatex } from "./ApercuExpressionLatex";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceCaracteristiquesAlgebriques;
  tentativesUtilisees: number;
  tentativesMax: number;
  onValider: (reponse: string) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Étape "regroupe" (niveau 2, `inverse`/`racine_carree`/`racine_cubique` uniquement —
 * `prompt-corrections-niveau2-vague2.md`, point 2 — voir `necessiteRegroupe`,
 * `verificationCaracteristiquesAlgebriques.ts`, pour le garde-fou d'appel) — un champ libre où
 * l'élève écrit l'équation obtenue après avoir éliminé la fonction de référence (multiplier par le
 * dénominateur, élever au carré, élever au cube), vérifiée via `verifierRegroupe`
 * (`soumettreReponseRegroupe`, `sessionCaracteristiquesAlgebriques.ts`) contre le polynôme réel
 * correspondant. `exercice` reste typé au sens large (`ExerciceCaracteristiquesAlgebriques`, même
 * patron que `EtapeZerosAlgebrique.tsx`/`EtapeIsolementNiveau1.tsx`) — `instructionRegroupe`/
 * `placeholderRegroupe` n'acceptent que les 3 familles concernées, castées ici comme
 * `EtapeIsolementNiveau1.tsx` le fait déjà pour `carre`/`cube`, jamais un type plus étroit sur toute
 * la surface du composant (l'appelant, `AppCaracteristiquesAlgebriques.tsx`, garantit déjà la bonne
 * famille via `necessiteRegroupe` avant de monter ce composant). Miroir structurel
 * d'`EtapeDebarrasser.tsx` (niveau 1) — même patron "un champ libre + instruction adaptée à la
 * famille" — mais niveau 2 uniquement, insérée entre `isolement` (`inverse`/`racine_cubique`) ou
 * `validite` (`racine_carree`) et la suite. L'encadré du haut montre l'équation posée pour la
 * recherche des zéros, SANS le préfixe `f(x) =` (`formatEquationRechercheZerosLatex`, point 1 du
 * même prompt). L'équation isolée confirmée à l'étape précédente n'est plus rappelée ici via un
 * bloc "état actuel" isolé : elle apparaît désormais dans le récapitulatif "Ce qu'on sait déjà"
 * (`RecapitulatifPanel`, `calculerRecapitulatifCaracteristiquesAlgebriques`) affiché en haut de
 * chaque écran par `AppCaracteristiquesAlgebriques.tsx`.
 */
export function EtapeRegroupe({ exercice, tentativesUtilisees, tentativesMax, onValider, validation}: Props) {
  const [texte, setTexte] = useState("");
  const complet = texte.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    diagnostiquerRegroupe(exercice, texte) === "parse_error" ? messageIllisible("Équation non reconnue : écris les deux membres séparés par le signe =, avec les signes du clavier (vérifie les parenthèses)", placeholderRegroupe(famille)) : null;
  const famille = exercice.famille as "inverse" | "racine_carree" | "racine_cubique";
  const statut = tentativesUtilisees > 0 ? diagnostiquerRegroupe(exercice, texte) : undefined;
  const erronee = statut !== undefined && statut !== "correct";

  return (
    <div>
      <div className="equation-box">
        <Katex expression={formatEquationRechercheZerosLatex(exercice)} block />
      </div>
      <p className="prompt-text">{instructionRegroupe(famille)}</p>
      <ApercuExpressionLatex texte={texte} />
      <div className="field field-inline">
        <input
          className={`text-input${erronee ? " is-erronee" : ""}`}
          placeholder={placeholderRegroupe(famille)}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          aria-label="Équation regroupée"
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
