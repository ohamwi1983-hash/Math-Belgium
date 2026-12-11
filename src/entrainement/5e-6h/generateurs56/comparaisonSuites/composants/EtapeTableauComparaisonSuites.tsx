// Copie 5e (6h) de `5e-4h/components5e/EtapeTableauComparaisonSuites.tsx` (56gen11 ← 5gen18, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceComparaisonSuites } from "../core/comparaisonSuites.types";
import { consigneGenerale, consigneTableau, labelU, labelV, texteAideNiveau1, texteAideNiveau2 } from "../ui/formatComparaisonSuites";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisible } from "../../../../components/saisieIllisible";

interface Props {
  exercice: ExerciceComparaisonSuites;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /**
   * Statut à 3 valeurs — calculé côté PRÉSENTATION uniquement (motif A.1, déjà prouvé sur 5gen2),
   * jamais consommé par le score/les tentatives. Optionnel : un appelant qui ne le fournit pas
   * garde le message générique historique.
   */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Statut à 3 valeurs d'UNE cellule (A.2 — highlight rouge indépendant par champ). */
  diagnostiquerCellule?: (index: number, texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "tableau" — un vrai `<table>` à 4 lignes (fenêtre de rangs consécutifs décalée au hasard,
 * le rang de bascule à une position variable) × 2 colonnes (Aₙ, Bₙ) — 8 champs numériques, jamais une
 * liste plate (la disposition en tableau est pédagogiquement centrale ici : c'est en la parcourant
 * que l'élève repère lui-même la bascule à l'écran suivant). Champs ≥ 44 px de haut (cible tactile). */
export function EtapeTableauComparaisonSuites({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, diagnostiquerCellule, validation}: Props) {
  const nLignes = exercice.nTable.length;
  const [valeurs, setValeurs] = useState<string[]>(() => Array.from({ length: 2 * nLignes }, () => ""));
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const saisie = useTentativeLisible();
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = valeurs.every((v) => v.trim() !== "");
  const aide2 = texteAideNiveau2(exercice, "tableau");

  const apresEchec = tentativesUtilisees > 0;
  function celluleErronee(i: number): boolean {
    return apresEchec && !!diagnostiquerCellule && diagnostiquerCellule(i, valeurs[i]) !== "correct";
  }

  function modifier(i: number, valeur: string) {
    setValeurs((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  function valider() {
    if (!complet) return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const statutSoumis = diagnostiquer ? diagnostiquer(valeurs) : null;
    saisie.essayer(statutSoumis === "parse_error" ? messageIllisible("Nombre non reconnu : écris un nombre dans chaque case (virgule ou point)", "1234,5") : null, () => setDernierStatut(statutSoumis));
    if (statutSoumis === "parse_error") return;
    onValider(valeurs);
  }

  return (
    <div>
      <p className="prompt-text">{consigneGenerale(exercice)}</p>
      <p className="prompt-text">{consigneTableau(exercice)}</p>
      <div style={{ overflowX: "auto" }}>
        <table className="summary-table-scroll">
          <thead>
            <tr>
              <th>n</th>
              <th>
                <Katex expression="A_n" />
                <br />
                <small>{labelU(exercice)}</small>
              </th>
              <th>
                <Katex expression="B_n" />
                <br />
                <small>{labelV(exercice)}</small>
              </th>
            </tr>
          </thead>
          <tbody>
            {exercice.nTable.map((n, i) => (
              <tr key={n}>
                <td>{n}</td>
                <td>
                  <input
                    type="text"
                    aria-label={`A pour n = ${n}`}
                    style={{ minHeight: 44 }}
                    className={`text-input${celluleErronee(i) ? " is-erronee" : ""}`}
                    value={valeurs[i]}
                    onChange={(e) => modifier(i, e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    aria-label={`B pour n = ${n}`}
                    style={{ minHeight: 44 }}
                    className={`text-input${celluleErronee(i + nLignes) ? " is-erronee" : ""}`}
                    value={valeurs[i + nLignes]}
                    onChange={(e) => modifier(i + nLignes, e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {niveauAide >= 1 && (
        <div className="aide-5e">
          <p><TexteInsistance texte={texteAideNiveau1(exercice, "tableau")} /></p>
          {niveauAide >= 2 && aide2.latex.length > 0 && <Katex expression={aide2.latex} block />}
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
