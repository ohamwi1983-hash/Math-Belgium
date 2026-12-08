// Copie 5e (6h) de `5e-4h/components5e/EtapeArgumentEquationTrig.tsx` (56gen119 ← 5gen10, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceEquationTrig } from "../../../../5e-4h/core5e/equationsTrigonometriques.types";
import type { ReponseArgument } from "../moteur/verificationEquationTrig5gen10";
import { ANNONCE_PRECISION_DECIMAL, CONSIGNE_GENERALE_EQUATION_TRIG, formatArgumentLatex, formatEquationEnonceLatex } from "../../../../5e-4h/ui5e/formatEquationTrig";
import { formatQuestionArgumentTexte } from "../ui/formatEquationTrigonometrique";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import { CalculatriceScientifique } from "../../../../5e-4h/components5e/CalculatriceScientifique";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { aidesArgument, messageCibleArgument } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";

interface Props {
  exercice: ExerciceEquationTrig;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseArgument) => void;
  /** Statut à 3 valeurs (correct/not_equivalent/parse_error) calculé côté PRÉSENTATION uniquement,
   * pour différencier le message affiché après une tentative échouée — jamais consommé par le
   * score, qui reste piloté par le booléen historique déclenché via `onValider`. Optionnel : un
   * appelant qui ne le fournit pas garde le message générique historique. */
  diagnostiquer?: (reponse: ReponseArgument) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran 1 — résoudre pour l'argument u=ax+b. Add-as-needed (1 ligne pour tan/cas spécial, 2 pour
 * le cas général) + gate 2 boutons "Aucune solution"/"Au moins une série d'angles" (cos/sin
 * uniquement, jamais tan — D.1, même patron que `EtapeCEDomaineDefinition.tsx`). Calculatrice
 * scientifique affichée UNIQUEMENT en régime "decimal" (D.1 — jamais pour une valeur d'angle
 * particulier, régime "exact"). */
export function EtapeArgumentEquationTrig({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const gateActif = exercice.fonction !== "tan";
  const [choixAucuneSolution, setChoixAucuneSolution] = useState<boolean | null>(gateActif ? null : false);
  const [lignes, setLignes] = useState<string[]>([""]);
  const saisie = useTentativeLisible<ReponseArgument>();
  const montrerErreurs = tentativesUtilisees > 0;
  const lignesVisibles = choixAucuneSolution === false;
  const complet = choixAucuneSolution === true || (lignesVisibles && lignes.length > 0 && lignes.every((l) => l.trim() !== ""));
  const reponseCourante: ReponseArgument = choixAucuneSolution === true ? { aucuneSolution: true } : { aucuneSolution: false, lignes };
  const lignesErronee = (saisie.illisible || montrerErreurs) && lignesVisibles && !!diagnostiquer && diagnostiquer(reponseCourante) !== "correct";

  function ajouterLigne() {
    setLignes((arr) => [...arr, ""]);
  }
  function retirerLigne(i: number) {
    setLignes((arr) => arr.filter((_, j) => j !== i));
  }
  function modifierLigne(i: number, valeur: string) {
    setLignes((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  function valider() {
    if (!complet) return;
    const reponse: ReponseArgument = choixAucuneSolution === true ? { aucuneSolution: true } : { aucuneSolution: false, lignes };
    // Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée).
    saisie.tenter(reponse, estLisible(diagnostiquer?.(reponse)), onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_EQUATION_TRIG}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={formatEquationEnonceLatex(exercice)} block />
          </div>
        }
      />
      <p className="prompt-text">
        {formatQuestionArgumentTexte(exercice.fonction)} <Katex expression={exercice.k.latex} /> ?
        {exercice.regime === "decimal" && ANNONCE_PRECISION_DECIMAL}
      </p>
      {exercice.regime === "decimal" && <CalculatriceScientifique />}
      {gateActif && (
        <div className="options-grid">
          <button type="button" className={choixAucuneSolution === true ? "btn toggle-active" : "btn"} onClick={() => setChoixAucuneSolution(true)}>
            Aucune solution
          </button>
          <button type="button" className={choixAucuneSolution === false ? "btn toggle-active" : "btn"} onClick={() => setChoixAucuneSolution(false)}>
            Au moins une série d'angles
          </button>
        </div>
      )}
      {lignesVisibles && (
        <div className="contenu-conditionnel">
          {lignes.map((ligne, i) => (
            <div key={i}>
              <ApercuExpressionLatex texte={ligne} />
              <div className="field-row">
              <input
                type="text"
                className={`text-input${lignesErronee ? " is-erronee" : ""}`}
                value={ligne}
                onChange={(e) => modifierLigne(i, e.target.value)}
                placeholder="ex : 2π/5 + 2kπ"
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
            + Ajouter une série
          </button>
        </div>
      )}
      <AidesTrig niveauAide={niveauAide} aides={aidesArgument(exercice.fonction, formatArgumentLatex(exercice.a, exercice.b), exercice.k.latex)} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        <RetourSaisieTrig
          illisible={saisie.illisible}
          champ="solutions"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          cible={montrerErreurs && saisie.soumise ? messageCibleArgument(exercice.fonction, exercice.branchesU, exercice.aucuneSolution, saisie.soumise) : null}
        />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
