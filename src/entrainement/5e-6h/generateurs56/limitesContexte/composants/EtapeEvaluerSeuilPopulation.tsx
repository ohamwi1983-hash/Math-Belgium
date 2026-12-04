// Copie 5e (6h) de `5e-4h/components5e/EtapeEvaluerSeuilPopulation.tsx` (56gen63 ← 5gen23, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExercicePopulation } from "../../../../5e-4h/core5e/limitesContexte.types";
import { consignePhaseRiche, labelsChampsLatex } from "../ui/formatLimitesContexte";
import type { ReponseEvaluerSeuil, StatutEvaluerSeuil } from "../moteur/verificationLimitesContexte";
import { Katex } from "../../../../5e-4h/components/Katex";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { CalculatriceScientifique } from "../../../../5e-4h/components5e/CalculatriceScientifique";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import { aidesContexteLimites, cibleContexteLimites, saisieContexteRefusee, texteIllisibleContexte } from "../ui/retoursLimitesContexte";
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";

interface Props {
  exercice: ExercicePopulation;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseEvaluerSeuil) => void;
  diagnostiquer?: (reponse: ReponseEvaluerSeuil) => StatutEvaluerSeuil;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "evaluerSeuil" (famille D, unique) — valeur numérique + choix Supérieur/Inférieur gradés
 * EN PARALLÈLE (motif `EtapeDecisionOptimisation`, 4e), jamais un Oui/Non isolé sans second élément
 * structuré vérifié indépendamment. */
export function EtapeEvaluerSeuilPopulation({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [valeur, setValeur] = useState("");
  const [comparaison, setComparaison] = useState<"superieur" | "inferieur" | null>(null);
  const [illisible, setIllisible] = useState(false);
  const [soumise, setSoumise] = useState<string | null>(null);
  const complet = valeur.trim() !== "" && comparaison !== null;
  const apresEchec = tentativesUtilisees > 0;
  const statuts = apresEchec && diagnostiquer && complet ? diagnostiquer({ valeur, comparaison }) : null;

  function valider() {
    if (!complet) return;
    const reponse: ReponseEvaluerSeuil = { valeur, comparaison };
    // Règle commune (lots B–D) : valeur illisible → message, aucune tentative (moteur aussi).
    if (saisieContexteRefusee(exercice, "evaluerSeuil", [valeur])) {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    setSoumise(valeur);
    onValider(reponse);
  }

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={consignePhaseRiche(exercice, "evaluerSeuil")} />
      </p>

      <div className="field champ-reponse-latex champ-reponse-latex-etroit">
        <span className="field-label-latex">
          <Katex expression={labelsChampsLatex(exercice, "evaluerSeuil")[0]} />
        </span>
        <input
          type="text"
          className={`text-input${statuts && statuts.valeur !== "correct" ? " is-erronee" : ""}`}
          value={valeur}
          onChange={(e) => {
            setValeur(normaliserSigneMoins(e.target.value));
            setIllisible(false);
          }}
          placeholder="ex : 87,25"
        />
      </div>

      <div className="options-grid-compact">
        <button
          type="button"
          className={`btn${comparaison === "superieur" ? " toggle-active" : ""}${statuts && !statuts.comparaisonCorrecte && comparaison === "superieur" ? " is-erronee" : ""}`}
          onClick={() => setComparaison("superieur")}
        >
          Supérieur au seuil
        </button>
        <button
          type="button"
          className={`btn${comparaison === "inferieur" ? " toggle-active" : ""}${statuts && !statuts.comparaisonCorrecte && comparaison === "inferieur" ? " is-erronee" : ""}`}
          onClick={() => setComparaison("inferieur")}
        >
          Inférieur au seuil
        </button>
      </div>

      <CalculatriceScientifique />
      <PiedEcranFonctions
        aides={aidesContexteLimites(exercice, "evaluerSeuil")}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={illisible}
        texteIllisible={texteIllisibleContexte("evaluerSeuil", [valeur])}
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        cible={soumise !== null && tentativesUtilisees > 0 ? cibleContexteLimites(exercice, "evaluerSeuil", [soumise]) : null}
        validation={validation}
      />
    </div>
  );
}
