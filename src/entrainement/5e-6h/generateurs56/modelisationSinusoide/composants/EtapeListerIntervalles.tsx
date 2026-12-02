// Copie 5e (6h) de `5e-4h/components5e/EtapeListerIntervalles.tsx` (56gen39 ← 5gen13, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceModelisationSinusoide } from "../../../../5e-4h/core5e/modelisationSinusoide.types";
import { consignePhaseFragments, texteAideNiveau2 } from "../ui/formatModelisationSinusoide";
import { FragmentsConsigneSinusoide } from "./FragmentsConsigneSinusoide";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { aidesModelisation } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";

interface Props {
  exercice: ExerciceModelisationSinusoide;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (paires: [string, string][]) => void;
  /** Statut à 3 valeurs (correct/not_equivalent/parse_error), même motif que 5gen2 (A.1) — voir
   * `EtapeChampSimpleModelisation.tsx` pour la documentation complète. */
  diagnostiquer?: (paires: [string, string][]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "listerIntervallesInequation" — add-as-needed de PAIRES (borne inf/borne sup), ordre
 * indifférent (équivalence d'ensembles côté vérification). */
export function EtapeListerIntervalles({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [paires, setPaires] = useState<[string, string][]>([["", ""]]);
  const saisie = useTentativeLisible<[string, string][]>();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = paires.length > 0 && paires.every(([inf, sup]) => inf.trim() !== "" && sup.trim() !== "");
  /** Les paires forment UNE seule réponse (l'ensemble d'intervalles, équivalence d'ensembles côté
   * vérification), jamais des champs indépendants — même flag partagé par toute la liste que
   * "pointsErronee" dans `EnsembleReelGuideBuilder.tsx` (A.2). */
  const pairesErronee = (saisie.illisible || montrerErreurs) && !!diagnostiquer && complet && diagnostiquer(paires) !== "correct";

  function ajouterPaire() {
    setPaires((arr) => [...arr, ["", ""]]);
  }
  function retirerPaire(i: number) {
    setPaires((arr) => arr.filter((_, j) => j !== i));
  }
  function modifierBorne(i: number, cote: 0 | 1, valeur: string) {
    setPaires((arr) => arr.map((p, j) => (j === i ? ([cote === 0 ? valeur : p[0], cote === 1 ? valeur : p[1]] as [string, string]) : p)));
  }
  function valider() {
    if (!complet) return;
    // Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée).
    saisie.tenter(paires, estLisible(diagnostiquer?.(paires)), onValider);
  }

  return (
    <div>
      <p className="prompt-text"><FragmentsConsigneSinusoide fragments={consignePhaseFragments(exercice, "listerIntervallesInequation")} /></p>
      {paires.map(([inf, sup], i) => (
        <div key={i} className="field-row">
          <input
            type="text"
            className={`text-input${pairesErronee ? " is-erronee" : ""}`}
            value={inf}
            onChange={(e) => modifierBorne(i, 0, e.target.value)}
            placeholder="borne inf"
          />
          <input
            type="text"
            className={`text-input${pairesErronee ? " is-erronee" : ""}`}
            value={sup}
            onChange={(e) => modifierBorne(i, 1, e.target.value)}
            placeholder="borne sup"
          />
          {paires.length > 1 && (
            <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => retirerPaire(i)}>
              ×
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn" onClick={ajouterPaire}>
        + Ajouter un intervalle
      </button>
      <AidesTrig niveauAide={niveauAide} aides={aidesModelisation(exercice, "listerIntervallesInequation", texteAideNiveau2(exercice, "listerIntervallesInequation"))} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        <RetourSaisieTrig
          illisible={saisie.illisible}
          champ="intervalles"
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
