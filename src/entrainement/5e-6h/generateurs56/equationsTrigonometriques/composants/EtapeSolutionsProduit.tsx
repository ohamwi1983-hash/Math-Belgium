// Copie 5e (6h) de `5e-4h/components5e/EtapeSolutionsProduit.tsx` (56gen119 ← 5gen10, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceProduitFacteurs } from "../../../../5e-4h/core5e/equationsTrigonometriques.types";
import { ANNONCE_PRECISION_PRODUIT_SOLUTIONS, AVERTISSEMENT_TANGENTE_INDEFINIE, CONSIGNE_SOLUTIONS_PRODUIT, ensembleApproche, formatEnonceProduitLatex, produitContientTangente, regimeProduit } from "../ui/formatEquationTrigonometrique";
import { decouperEquationLongueLatex } from "../../../../5e-4h/ui5e/blocFitterEquation";
import { CONSIGNE_GENERALE_EQUATION_TRIG, formatBrancheLatex, relationBranche } from "../../../../5e-4h/ui5e/formatEquationTrig";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import { CercleTrigEquationSketch } from "../../../../5e-4h/components5e/CercleTrigEquationSketch";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { aidesSolutions, exclusionsProduit, messageCibleSolutions } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";

interface Props {
  exercice: ExerciceProduitFacteurs;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** Statut à 3 valeurs, calculé côté PRÉSENTATION uniquement — voir `EtapeArgumentEquationTrig`. */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran final (famille "produit") — l'union des solutions des 2 facteurs, add-as-needed, même
 * patron que `EtapeSolutionsEquationTrig`. */
export function EtapeSolutionsProduit({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [lignes, setLignes] = useState<string[]>([""]);
  const saisie = useTentativeLisible<string[]>();
  const montrerErreurs = tentativesUtilisees > 0;
  const lignesErronee = (saisie.illisible || montrerErreurs) && !!diagnostiquer && diagnostiquer(lignes) !== "correct";
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");
  const pointsAffiches = niveauAide >= 2 && exercice.solutionsUnion.length > 0 ? [exercice.solutionsUnion[0]] : [];
  /** L'union peut mélanger des solutions d'un facteur en régime "exact" et d'un facteur en régime
   * "decimal" (possible seulement pour le sous-cas "factoree", où les 2 facteurs sont tirés
   * indépendamment — voir `produitFacteurs.ts`). Formulation générique qui reste correcte dans les
   * 2 cas (mélange OU tout-décimal) plutôt que d'affirmer à tort que TOUTES les valeurs listées sont
   * décimales quand certaines sont en réalité des angles remarquables exacts. */
  // Annonce d'arrondi seulement si une solution est approchée (P5).
  const auMoinsUnFacteurDecimal = ensembleApproche(exercice.solutionsUnion);

  function valider() {
    if (!complet) return;
    // Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée).
    saisie.tenter(lignes, estLisible(diagnostiquer?.(lignes)), onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_EQUATION_TRIG}
        blocDonnees={
          <div className="equation-box equation-box-termes">
            {decouperEquationLongueLatex(formatEnonceProduitLatex(exercice)).map((morceau, i) => (
              <Katex key={i} expression={morceau} />
            ))}
          </div>
        }
      />
      <p className="prompt-text">
        {CONSIGNE_SOLUTIONS_PRODUIT}
        {auMoinsUnFacteurDecimal && ANNONCE_PRECISION_PRODUIT_SOLUTIONS}
        {produitContientTangente(exercice) && AVERTISSEMENT_TANGENTE_INDEFINIE}
      </p>
      {niveauAide >= 2 && <CercleTrigEquationSketch points={pointsAffiches} regime={regimeProduit(exercice)} />}
      {lignes.map((ligne, i) => (
        <div key={i}>
          <ApercuExpressionLatex texte={ligne} />
          <div className="field-row">
            <input
              type="text"
              className={`text-input${lignesErronee ? " is-erronee" : ""}`}
              value={ligne}
              onChange={(e) => setLignes((arr) => arr.map((v, j) => (j === i ? e.target.value : v)))}
              placeholder="ex : 2π/5"
            />
            {lignes.length > 1 && (
              <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => setLignes((arr) => arr.filter((_, j) => j !== i))}>
                ×
              </button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className="btn" onClick={() => setLignes((arr) => [...arr, ""])}>
        + Ajouter une solution
      </button>
      <AidesTrig niveauAide={niveauAide} aides={aidesSolutions([...exercice.facteur1.branchesX, ...exercice.facteur2.branchesX].map((br) => `x ${relationBranche(br)} ${formatBrancheLatex(br)}`), produitContientTangente(exercice))} />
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
          cible={montrerErreurs && saisie.soumise ? messageCibleSolutions(saisie.soumise, exercice.solutionsUnion, exclusionsProduit(exercice)) : null}
        />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
