// Copie 5e (6h) de `5e-4h/components5e/EtapeSysteme.tsx` (56gen39 ← 5gen13, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceModelisationSinusoide } from "../../../../5e-4h/core5e/modelisationSinusoide.types";
import type { ReponseSysteme } from "../moteur/sessionModelisationSinusoide";
import { arrondiPrecis, consignePhaseFragments, texteAideNiveau2 } from "../ui/formatModelisationSinusoide";
import { FragmentsConsigneSinusoide } from "./FragmentsConsigneSinusoide";

const virgule = (v: number) => String(v).replace(".", ",").replace("-", "−");
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { aidesModelisation } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { diagnostiquerSysteme } from "../moteur/verificationModelisationSinusoide";

interface Props {
  exercice: ExerciceModelisationSinusoide;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseSysteme) => void;
  /** Statut à 3 valeurs (correct/not_equivalent/parse_error), même motif que 5gen2 (A.1) — voir
   * `EtapeChampSimpleModelisation.tsx` pour la documentation complète. */
  diagnostiquer?: (reponse: ReponseSysteme) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "systeme" (technique B3 uniquement) — 2 champs, une équation linéarisée en (ω,φ) par
 * point connu (t₁,v₁)/(t₂,v₂). */
export function EtapeSysteme({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const donnees = exercice.phase1;
  if (donnees.technique !== "b3") throw new Error("EtapeSysteme : technique hors 'b3'");
  const [equation1, setEquation1] = useState("");
  const [equation2, setEquation2] = useState("");
  const saisie = useTentativeLisible<ReponseSysteme>();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = equation1.trim() !== "" && equation2.trim() !== "";
  /** equation1/equation2 diagnostiquées INDÉPENDAMMENT (`diagnostiquerSysteme` réutilisée
   * directement par équation, même logique que `diagnostiquerSystemePhase` côté App, qui combine
   * ces 2 mêmes appels — A.2). "parse_error" (pas de "=" dans le champ) compte comme erronée. */
  function statutEquation(texte: string, t: number, alpha: number): StatutVerification {
    const [gauche, droite] = texte.split("=");
    if (gauche === undefined || droite === undefined) return "parse_error";
    return diagnostiquerSysteme(gauche, droite, t, 1, alpha);
  }
  const equation1Erronee = (saisie.illisible || montrerErreurs) && statutEquation(equation1, donnees.t1, donnees.alpha1) !== "correct";
  const equation2Erronee = (saisie.illisible || montrerErreurs) && statutEquation(equation2, donnees.t2, donnees.alpha2) !== "correct";

  function valider() {
    if (!complet) return;
    const reponse = { equation1, equation2 };
    // Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée).
    saisie.tenter(reponse, estLisible(diagnostiquer?.(reponse)), onValider);
  }

  return (
    <div>
      <p className="prompt-text"><FragmentsConsigneSinusoide fragments={consignePhaseFragments(exercice, "systeme")} /></p>
      <ApercuExpressionLatex texte={equation1} />
      <div className="field">
        <label className="field-label field-label-minuscule">équation pour t₁={donnees.t1}, f₁={virgule(arrondiPrecis(donnees.v1))} :</label>
        <input
          type="text"
          className={`text-input${equation1Erronee ? " is-erronee" : ""}`}
          value={equation1}
          onChange={(e) => setEquation1(e.target.value)}
          placeholder="ex : 2ω + φ = arcsin((1,5 − 4)/5)"
        />
      </div>
      <ApercuExpressionLatex texte={equation2} />
      <div className="field">
        <label className="field-label field-label-minuscule">équation pour t₂={donnees.t2}, f₂={virgule(arrondiPrecis(donnees.v2))} :</label>
        <input
          type="text"
          className={`text-input${equation2Erronee ? " is-erronee" : ""}`}
          value={equation2}
          onChange={(e) => setEquation2(e.target.value)}
          placeholder="ex : 7ω + φ = arcsin((−1 − 4)/5)"
        />
      </div>
      <AidesTrig niveauAide={niveauAide} aides={aidesModelisation(exercice, "systeme", texteAideNiveau2(exercice, "systeme"))} />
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
