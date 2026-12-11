// Copie 5e (6h) de `5e-4h/components5e/EtapeTermesMultiplesSuiteGeometrique.tsx` (56gen2 ← 5gen15, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import { useState } from "react";
import type { ExercicePrincipalSuiteGeometrique, ExerciceSuiteGeometrique } from "../../../../5e-4h/core5e/suitesGeometriques.types";
import type { PhaseSuiteGeometrique } from "../moteur/typesSuiteGeometrique";
import {
  consigneGenerale,
  consignePhase,
  formatTermesDonneesLatex,
  labelsCalculerTermesAlgebrique,
  labelsTermesProches,
  texteAideNiveau1,
  texteAideNiveau2,
  noteAideNiveau1,
} from "../ui/formatSuiteGeometrique";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisible } from "../../../../components/saisieIllisible";

interface Props {
  exercice: ExerciceSuiteGeometrique;
  phase: PhaseSuiteGeometrique;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** Statut à 3 valeurs (A.1) calculé côté PRÉSENTATION uniquement — optionnel. */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Diagnostic INDÉPENDANT par champ, index par index (A.2, surlignage rouge) — chaque champ de
   * cet écran porte sa propre cible (ou son propre ensemble de cibles interchangeables pour
   * "termesConsecutifsMoyenneRiche"), jamais une seule vérification globale. */
  diagnostiquerChamp?: (index: number, valeur: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

function labelsPourPhase(exercice: ExerciceSuiteGeometrique, phase: PhaseSuiteGeometrique): string[] {
  if (phase === "calculerTermesAlgebrique") return labelsCalculerTermesAlgebrique(exercice);
  return labelsTermesProches(exercice as ExercicePrincipalSuiteGeometrique);
}

/** Écran à PLUSIEURS champs numériques FIXES (jamais add-as-needed) — réutilisé par
 * "termesProches"/B1/B2 (4 indices, labels LaTeX) et "calculerTermesAlgebrique" (1 ou 2 champs
 * selon la famille/le sous-cas, labels LaTeX également — voir `labelsCalculerTermesAlgebrique`). */
export function EtapeTermesMultiplesSuiteGeometrique({
  exercice,
  phase,
  tentativesUtilisees,
  tentativesMax,
  niveauAide,
  niveauAideMax,
  onActiverAide,
  onValider,
  diagnostiquer,
  diagnostiquerChamp,
  validation,
}: Props) {
  const labels = labelsPourPhase(exercice, phase);
  const [valeurs, setValeurs] = useState<string[]>(() => labels.map(() => ""));
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const saisie = useTentativeLisible();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = valeurs.every((v) => v.trim() !== "");
  const apresEchec = tentativesUtilisees > 0;

  function modifier(i: number, valeur: string) {
    setValeurs((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  function valider() {
    if (!complet) return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const statutSoumis = diagnostiquer ? diagnostiquer(valeurs) : null;
    saisie.essayer(statutSoumis === "parse_error" ? messageIllisible("Nombre non reconnu : écris un nombre (virgule ou point, ou une fraction avec /)", "13/7 ou 2,4") : null, () => setDernierStatut(statutSoumis));
    if (statutSoumis === "parse_error") return;
    onValider(valeurs);
  }

  const enLatex = phase.startsWith("termesProches") || phase === "calculerTermesAlgebrique";
  const aide2 = texteAideNiveau2(exercice, phase);

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={consigneGenerale(exercice)}
        blocDonnees={
          <div className="equation-box equation-box-donnees">
            {formatTermesDonneesLatex(exercice).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        }
      />
      <p className="prompt-text">{consignePhase(exercice, phase)}</p>
      {labels.map((label, i) => {
        const champErronee = apresEchec && !!diagnostiquerChamp && diagnostiquerChamp(i, valeurs[i]) !== "correct";
        return (
          <div key={i} className="field field-inline">
            <label className="field-label field-label-minuscule">{enLatex ? <Katex expression={label} /> : label}</label>
            <input type="text" className={`text-input${champErronee ? " is-erronee" : ""}`} value={valeurs[i]} onChange={(e) => modifier(i, normaliserSigneMoins(e.target.value))} />
          </div>
        );
      })}
      {niveauAide >= 1 && (
        <div className="aide-5e">
          {noteAideNiveau1(exercice, phase) && <p><TexteInsistance texte={noteAideNiveau1(exercice, phase)} /></p>}
          <Katex expression={texteAideNiveau1(exercice, phase)} block />
          {niveauAide >= 2 && aide2.length > 0 && <Katex expression={aide2} block />}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : montrerErreurs && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax, dernierStatut)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
