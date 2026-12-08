// Copie 5e (6h) de `5e-4h/components5e/EtapeSepararFacteursProduit.tsx` (56gen119 ← 5gen10, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceProduitFacteurs } from "../../../../5e-4h/core5e/equationsTrigonometriques.types";
import { CONSIGNE_SEPARER_FACTEURS, formatEnonceProduitLatex } from "../ui/formatEquationTrigonometrique";
import { CONSIGNE_GENERALE_EQUATION_TRIG } from "../../../../5e-4h/ui5e/formatEquationTrig";
import { decouperEquationLongueLatex } from "../../../../5e-4h/ui5e/blocFitterEquation";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { aidesSeparerFacteurs } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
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
  onValider: (lignes: string[]) => void;
  /** Statut à 3 valeurs, calculé côté PRÉSENTATION uniquement — voir `EtapeArgumentEquationTrig`. */
  diagnostiquer?: (lignes: string[]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "séparer en 2 équations" (famille "produit") — EXACTEMENT 2 champs (un produit à 2
 * facteurs, jamais add-as-needed), ordre indifférent côté vérification. */
export function EtapeSepararFacteursProduit({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [ligne1, setLigne1] = useState("");
  const [ligne2, setLigne2] = useState("");
  const saisie = useTentativeLisible<string[]>();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = ligne1.trim() !== "" && ligne2.trim() !== "";
  // Ordre indifférent côté vérification (échange autorisé) — les 2 champs ne peuvent pas être
  // diagnostiqués séparément, un même statut combiné s'applique aux 2.
  const lignesErronee = (saisie.illisible || montrerErreurs) && !!diagnostiquer && complet && diagnostiquer([ligne1, ligne2]) !== "correct";

  function valider() {
    if (!complet) return;
    const lignes = [ligne1, ligne2];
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
      <p className="prompt-text">{CONSIGNE_SEPARER_FACTEURS}</p>
      <ApercuExpressionLatex texte={ligne1} label="Équation 1" />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule">Équation 1</label>
        <input type="text" className={`text-input${lignesErronee ? " is-erronee" : ""}`} value={ligne1} onChange={(e) => setLigne1(e.target.value)} placeholder="ex : cos(5x)=0" />
      </div>
      <ApercuExpressionLatex texte={ligne2} label="Équation 2" />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule">Équation 2</label>
        <input type="text" className={`text-input${lignesErronee ? " is-erronee" : ""}`} value={ligne2} onChange={(e) => setLigne2(e.target.value)} placeholder="ex : cos(5x)=3/7" />
      </div>
      <AidesTrig niveauAide={niveauAide} aides={aidesSeparerFacteurs()} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        <RetourSaisieTrig
          illisible={saisie.illisible}
          champ="equation"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          cible={montrerErreurs && saisie.soumise ? null : null}
        />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
