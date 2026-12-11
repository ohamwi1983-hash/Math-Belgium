// Copie 5e (6h) de `5e-4h/components5e/EtapeSommeInfinie.tsx` (56gen2 ← 5gen15, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import { useState } from "react";
import type { ExerciceSuiteGeometrique } from "../../../../5e-4h/core5e/suitesGeometriques.types";
import type { PhaseSuiteGeometrique } from "../moteur/typesSuiteGeometrique";
import type { ReponseSommeInfinie } from "../moteur/verificationSuiteGeometrique";
import { consigneGenerale, consignePhase, formatTermesDonneesLatex, texteAideNiveau1, texteAideNiveau2, noteAideNiveau1 } from "../ui/formatSuiteGeometrique";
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
  phase: "sommeInfinie" | "sommeInfinieB1" | "sommeInfinieB2";
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseSommeInfinie) => void;
  /** Statut à 3 valeurs (A.1) calculé côté PRÉSENTATION uniquement — optionnel. */
  diagnostiquer?: (reponse: ReponseSommeInfinie) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "sommeInfinie"/B1/B2 — choix Existe/N'existe pas PUIS, si "Existe", la valeur — piège
 * central : |q|<1 STRICTEMENT (q=1 ou q=-1 répondent tous deux "n'existe pas", contrairement à la
 * convergence de la suite elle-même). */
export function EtapeSommeInfinie({ exercice, phase, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [existe, setExiste] = useState<boolean | null>(null);
  const [valeur, setValeur] = useState("");
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const saisie = useTentativeLisible();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = existe === false || (existe === true && valeur.trim() !== "");
  const apresEchec = tentativesUtilisees > 0;
  const valeurErronee = apresEchec && existe === true && !!diagnostiquer && diagnostiquer({ existe: true, valeur }) !== "correct";
  const aide2 = texteAideNiveau2(exercice, phase as PhaseSuiteGeometrique);

  function valider() {
    if (existe === null || !complet) return;
    const reponse: ReponseSommeInfinie = { existe, valeur: existe ? valeur : "" };
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const statutSoumis = diagnostiquer ? diagnostiquer(reponse) : null;
    saisie.essayer(statutSoumis === "parse_error" ? messageIllisible("Somme non reconnue : écris un nombre (virgule ou point, ou une fraction avec /)", "13/7 ou 2,4") : null, () => setDernierStatut(statutSoumis));
    if (statutSoumis === "parse_error") return;
    onValider(reponse);
  }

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

      <div className="options-grid-compact">
        <button type="button" className={`btn ${existe === true ? "toggle-active" : ""}`} onClick={() => setExiste(true)}>
          Elle existe
        </button>
        <button type="button" className={`btn ${existe === false ? "toggle-active" : ""}`} onClick={() => setExiste(false)}>
          Elle n'existe pas
        </button>
      </div>

      {existe === true && (
        <div className="field field-inline contenu-conditionnel">
          <label className="field-label field-label-minuscule">
            <Katex expression="S_\infty =" />
          </label>
          <input type="text" className={`text-input${valeurErronee ? " is-erronee" : ""}`} value={valeur} onChange={(e) => setValeur(normaliserSigneMoins(e.target.value))} />
        </div>
      )}

      {niveauAide >= 1 && (
        <div className="aide-5e">
          {noteAideNiveau1(exercice, phase as PhaseSuiteGeometrique) && <p><TexteInsistance texte={noteAideNiveau1(exercice, phase as PhaseSuiteGeometrique)} /></p>}
          <Katex expression={texteAideNiveau1(exercice, phase as PhaseSuiteGeometrique)} block />
          {niveauAide >= 2 && aide2.length > 0 && <Katex expression={aide2} block />}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={existe === null || !complet} onClick={valider}>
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
