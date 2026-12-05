// Copie 5e (6h) de `5e-4h/components5e/EtapeDecompositionFonction.tsx` (56gen52 ← 5gen2, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceDecompositionFonction } from "../../../../5e-4h/core5e/decompositionFonction.types";
import { aidesDecomposition, labelLigne } from "../../../../5e-4h/ui5e/formatDecompositionFonction";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { MESSAGES_ILLISIBLE_FONCTIONS, cibleDecomposition, decompositionIllisible } from "../../../../5e-4h/ui5e/retoursFonctions1";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import type { ReactNode } from "react";
import type { AideTrig } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";

/** Famille AJOUTÉE qui passe par cet écran (« voie 1 », 56gen52 `etagesTrigo`, lot 1 du 05/12/2026) : énoncé, aides,
 * lecture et message ciblé de la famille ; tout le reste (consigne, lignes « g(x) = », « + Ajouter une fonction »,
 * ligne de syntaxe, placeholder, message d'illisible) est celui de l'écran d'origine. Absent : écran d'origine. */
export interface SurMesureDecomposition {
  enTete: ReactNode;
  aides: AideTrig[];
  illisible: (lignes: string[]) => boolean;
  cible: (lignes: string[]) => FragmentConsigne[] | null;
}

interface Props {
  exercice: ExerciceDecompositionFonction;
  surMesure?: SurMesureDecomposition;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (lignes: string[]) => void;
  /**
   * Statut à 3 valeurs (correct/not_equivalent/parse_error) calculé côté PRÉSENTATION uniquement,
   * pour différencier le message affiché après une tentative échouée (promptcorrectionsregroupees.md,
   * A.1) — jamais consommé par `etapeTentatives.ts`/le score, qui reste piloté par le booléen
   * historique `onValider` déclenche côté moteur. Optionnel : un appelant qui ne le fournit pas
   * garde le message générique historique.
   */
  diagnostiquer?: (lignes: string[]) => StatutVerification;
  /** Motif de refus STRUCTUREL (la chaîne reconstruit f mais ne la décompose pas : ligne unique,
   * identité, couches fusionnées — audit 5e ch. 1, décision B). Affiché sans consommer de
   * tentative : `onValider` n'est pas appelé. */
  motifStructure?: (lignes: string[]) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran unique de 5gen2 — add-as-needed : une ligne LaTeX libre par fonction intermédiaire,
 * l'élève décide lui-même combien de lignes soumettre (jamais pré-rempli au nombre de couches
 * réellement tirées à la génération). */
export function EtapeDecompositionFonction({ exercice, surMesure, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, motifStructure, validation}: Props) {
  const [lignes, setLignes] = useState<string[]>(["", ""]);
  const [messageStructure, setMessageStructure] = useState<string | null>(null);
  const [illisible, setIllisible] = useState(false);
  const [soumises, setSoumises] = useState<string[] | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");
  /** La décomposition (toutes les lignes ensemble) forme UNE seule réponse — jamais une ligne
   * vérifiée isolément (`diagnostiquerDecomposition` juge la composition entière) — même flag
   * partagé par toutes les lignes, recalculé à chaque rendu depuis la saisie actuelle (A.2). */
  const lignesErronees = montrerErreurs && diagnostiquer !== undefined && diagnostiquer(lignes) !== "correct";

  function ajouterLigne() {
    setLignes((arr) => [...arr, ""]);
  }
  function retirerLigne(i: number) {
    setLignes((arr) => arr.filter((_, j) => j !== i));
  }
  function modifierLigne(i: number, valeur: string) {
    setLignes((arr) => arr.map((v, j) => (j === i ? valeur : v)));
    setMessageStructure(null);
    setIllisible(false);
  }
  function valider() {
    if (!complet) return;
    // Une ligne illisible : message, rien n'est transmis (aucune tentative consommée).
    if (surMesure ? surMesure.illisible(lignes) : decompositionIllisible(lignes) || diagnostiquer?.(lignes) === "parse_error") {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    const motif = motifStructure?.(lignes) ?? null;
    if (motif) {
      setMessageStructure(motif);
      return;
    }
    setMessageStructure(null);
    setSoumises(lignes);
    onValider(lignes);
  }

  return (
    <div>
      {surMesure ? (
        surMesure.enTete
      ) : (
        <>
          <p className="prompt-text">Soit la fonction f ci-dessous :</p>
          <div className="equation-box">
            <Katex expression={exercice.fLatex} block />
          </div>
        </>
      )}
      <p className="prompt-text">
        Décompose f(x) en fonctions intermédiaires, de la plus intérieure (appliquée en premier) à la plus extérieure.
      </p>
      {lignes.map((ligne, i) => (
        <div key={i}>
          <ApercuExpressionLatex texte={ligne} />
          <div className="field-row">
            <span className="ce-slot-latex">{labelLigne(i)}</span>
            <input
              type="text"
              className={`text-input${lignesErronees ? " is-erronee" : ""}`}
              value={ligne}
              onChange={(e) => modifierLigne(i, e.target.value)}
              placeholder="ex : 5x+7"
            />
            {lignes.length > 1 && (
              <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => retirerLigne(i)}>
                ×
              </button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className="btn" onClick={ajouterLigne}>
        + Ajouter une fonction
      </button>
      <p className="prompt-text" style={{ fontSize: "0.85rem", opacity: 0.8 }}>Saisie : sqrt(…) ou √ pour la racine carrée, cbrt(…) ou ∛ pour la racine cubique, abs(…) ou |…| pour la valeur absolue, ^ pour une puissance.</p>
      <PiedEcranFonctions
        aides={surMesure ? surMesure.aides : aidesDecomposition(exercice)}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={illisible}
        texteIllisible={MESSAGES_ILLISIBLE_FONCTIONS.decomposition}
        messageSansTentative={messageStructure ? `${messageStructure} Aucune tentative n'est comptée.` : undefined}
        tentativesUtilisees={montrerErreurs ? tentativesUtilisees : 0}
        tentativesMax={tentativesMax}
        cible={soumises ? (surMesure ? surMesure.cible(soumises) : cibleDecomposition(exercice, soumises)) : null}
        validation={validation}
      />
    </div>
  );
}
