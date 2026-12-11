// Copie 5e (6h) de `5e-4h/components5e/EtapeTrouverQ.tsx` (56gen2 ← 5gen15, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import { useState } from "react";
import type { ExerciceSuiteGeometrique } from "../../../../5e-4h/core5e/suitesGeometriques.types";
import { consigneGenerale, consignePhase, formatTermesDonneesLatex, texteAideNiveau1, texteAideNiveau2, noteAideNiveau1 } from "../ui/formatSuiteGeometrique";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import type { ReactNode } from "react";
import { MessageIllisible, MessageRetour, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisible, signalerSaisieIllisible } from "../../../../components/saisieIllisible";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";

/** Famille AJOUTÉE qui passe par cet écran (« voie 1 », 56gen2 `inserer`, lot 1 du 05/12/2026) : énoncé,
 * consigne et aides de la famille ; saisie illisible refusée sans tentative (message au gabarit), message
 * ciblé. Absent : écran d'origine, inchangé. */
export interface SurMesureTrouverQ {
  enTete: ReactNode;
  consigne: string;
  aides: ReactNode;
  illisible: (valeurs: string[]) => boolean;
  texteIllisible: string;
  cible: (valeurs: string[]) => FragmentConsigne[] | null;
}

interface Props {
  exercice: ExerciceSuiteGeometrique;
  surMesure?: SurMesureTrouverQ;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (valeurs: string[]) => void;
  /** Statut à 3 valeurs calculé côté PRÉSENTATION uniquement — optionnel. */
  diagnostiquer?: (valeurs: string[]) => StatutVerification;
  /** Diagnostic INDÉPENDANT par champ, index par index (A.2, surlignage rouge) — chaque valeur de
   * q saisie est comparée à l'ENSEMBLE des q cibles (1 ou 2 branches, interchangeables). */
  diagnostiquerChamp?: (index: number, valeur: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const MAX_VALEURS = 2;

/** Écran "trouverQ" — add-as-needed borné à 2 valeurs (`statutQ` ne vaut plus jamais que "unique"
 * ou "double" — voir `core5e/suitesGeometriques.types.ts`, `StatutQ="aucune"` est devenu
 * mathématiquement impossible sous la nouvelle construction et le bouton "aucune solution" a été
 * retiré : il n'aurait plus jamais pu être la bonne réponse, un mode qui n'était plus qu'un piège
 * dégénéré plutôt qu'un vrai cas pédagogique). */
export function EtapeTrouverQ({ exercice, surMesure, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, diagnostiquerChamp, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>([""]);
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const [illisible, setIllisible] = useState(false);
  const [soumises, setSoumises] = useState<string[] | null>(null);
  const saisie = useTentativeLisible();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = valeurs.every((v) => v.trim() !== "");
  const apresEchec = tentativesUtilisees > 0;
  const aide2 = surMesure ? "" : texteAideNiveau2(exercice, "trouverQ");

  function modifier(i: number, valeur: string) {
    setValeurs((arr) => arr.map((v, j) => (j === i ? valeur : v)));
    setIllisible(false);
  }
  function ajouter() {
    if (valeurs.length < MAX_VALEURS) setValeurs((arr) => [...arr, ""]);
  }
  function retirer(i: number) {
    setValeurs((arr) => arr.filter((_, j) => j !== i));
  }
  function valider() {
    if (!complet) return;
    if (surMesure) {
      if (surMesure.illisible(valeurs)) {
        setIllisible(true);
        signalerSaisieIllisible();
        return;
      }
      setIllisible(false);
      setSoumises(valeurs);
      onValider(valeurs);
      return;
    }
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const statutSoumis = diagnostiquer ? diagnostiquer(valeurs) : null;
    saisie.essayer(statutSoumis === "parse_error" ? messageIllisible("Raison non reconnue : écris q comme un nombre (virgule ou point, ou une fraction avec /)", "13/7 ou 2,4") : null, () => setDernierStatut(statutSoumis));
    if (statutSoumis === "parse_error") return;
    onValider(valeurs);
  }

  return (
    <div>
      {surMesure ? surMesure.enTete : <EnTeteExercice
        consigneGenerale={consigneGenerale(exercice)}
        blocDonnees={
          <div className="equation-box equation-box-donnees">
            {formatTermesDonneesLatex(exercice).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        }
      />}
      <p className="prompt-text">{surMesure ? surMesure.consigne : consignePhase(exercice, "trouverQ")}</p>

      {valeurs.map((v, i) => {
        const champErronee = (illisible && v.trim() !== "") || (apresEchec && !!diagnostiquerChamp && diagnostiquerChamp(i, v) !== "correct");
        return (
          <div key={i} className="field field-inline">
            <label className="field-label field-label-minuscule">
              <Katex expression={valeurs.length > 1 ? `q_{${i + 1}} =` : "q ="} />
            </label>
            <input type="text" className={`text-input${champErronee ? " is-erronee" : ""}`} value={v} onChange={(e) => modifier(i, normaliserSigneMoins(e.target.value))} />
            {valeurs.length > 1 && (
              <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => retirer(i)}>
                ×
              </button>
            )}
          </div>
        );
      })}
      {valeurs.length < MAX_VALEURS && (
        <button type="button" className="btn" onClick={ajouter}>
          + Ajouter une autre valeur
        </button>
      )}

      {surMesure ? surMesure.aides : niveauAide >= 1 && (
        <div className="aide-5e">
          {noteAideNiveau1(exercice, "trouverQ") && <p><TexteInsistance texte={noteAideNiveau1(exercice, "trouverQ")} /></p>}
          <Katex expression={texteAideNiveau1(exercice, "trouverQ")} block />
          {niveauAide >= 2 && aide2.length > 0 && <Katex expression={aide2} block />}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        {surMesure ? (
          <MessageRetour illisible={illisible} texteIllisible={surMesure.texteIllisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={montrerErreurs && soumises ? surMesure.cible(soumises) : null} />
        ) : saisie.message ? (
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
