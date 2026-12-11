// Copie 5e (6h) de `5e-4h/components5e/EtapeListeChampsClassique.tsx` (56gen8 ← 5gen17, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceSuiteClassique } from "../core/suitesClassiques.types";
import type { PhaseSuiteClassique } from "../moteur/typesSuiteClassique";
import { consigneGenerale, consignePhase, formatTermesDonneesLatex, labelsListe, texteAideNiveau1, texteAideNiveau2 } from "../ui/formatSuiteClassique";
import { Katex } from "../../../../5e-4h/components/Katex";
import { TexteMathsClassique } from "./TexteMathsClassique";
import { FigureSuiteClassique } from "./FigureSuiteClassique";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisible } from "../../../../components/saisieIllisible";

interface Props {
  exercice: ExerciceSuiteClassique;
  phase: PhaseSuiteClassique;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** Statut à 3 valeurs — voir `EtapeChampSimpleClassique.tsx`, même motif (A.1). */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Statut à 3 valeurs d'UN SEUL champ (A.2 — highlight rouge indépendant par champ). */
  diagnostiquerChamp?: (index: number, texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran à PLUSIEURS champs numériques FIXES (jamais add-as-needed) — réutilisé par 10 des 26
 * phases de 5gen17 (2 à 10 champs selon la phase, `labelsListe` détermine le nombre et la casse). */
export function EtapeListeChampsClassique({ exercice, phase, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, diagnostiquerChamp, validation}: Props) {
  const { labels, enLatex } = labelsListe(phase, exercice);
  const [valeurs, setValeurs] = useState<string[]>(() => labels.map(() => ""));
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const saisie = useTentativeLisible();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = valeurs.every((v) => v.trim() !== "");
  const aide2 = texteAideNiveau2(exercice, phase);

  const apresEchec = tentativesUtilisees > 0;
  function champErronee(i: number): boolean {
    return apresEchec && !!diagnostiquerChamp && diagnostiquerChamp(i, valeurs[i]) !== "correct";
  }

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

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={consigneGenerale(exercice)}
        blocDonnees={
          <>
            <div className="equation-box equation-box-donnees">
              {formatTermesDonneesLatex(exercice, phase).map((frag, i) => (
                <Katex key={i} expression={frag} />
              ))}
            </div>
            <FigureSuiteClassique exercice={exercice} phase={phase} />
          </>
        }
      />
      <p className="prompt-text">{consignePhase(exercice, phase)}</p>
      {labels.map((label, i) => (
        <div key={i} className="field field-inline">
          <label className="field-label field-label-minuscule">{enLatex ? <Katex expression={label} /> : label}</label>
          <input type="text" className={`text-input${champErronee(i) ? " is-erronee" : ""}`} value={valeurs[i]} onChange={(e) => modifier(i, e.target.value)} />
        </div>
      ))}
      {niveauAide >= 1 && (
        <div className="aide-5e">
          <p>
            <TexteMathsClassique texte={texteAideNiveau1(exercice, phase)} />
          </p>
          {niveauAide >= 2 && aide2.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <Katex expression={aide2} block />
            </div>
          )}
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
