// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeChampsIndependanceBayes.tsx` (64gen63, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import type { AideAvecLatex, ChampDef, FragmentConsigne, TableauAffichage } from "../ui6e/formatIndependanceBayes";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleChamps } from "../../../../components/saisieIllisible";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  tableauDonnees: TableauAffichage | null;
  consigneEcran: FragmentConsigne[];
  champs: ChampDef[];
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (valeurs: string[]) => void;
  diagnostiquer: (valeurs: string[]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Table en LECTURE SEULE (données/état actuel) — texte brut, jamais KaTeX (voir en-tête de
 * `ui6e/formatIndependanceBayes.ts`, `TableauAffichage`). Réutilise `.summary-table`/
 * `.summary-table-scroll` (`App.css`, déjà utilisées app-wide pour le récapitulatif final) — aucune
 * classe CSS nouvelle. */
export function TableAffichage({ tableau }: { tableau: TableauAffichage }) {
  return (
    <div className="summary-table-scroll">
      <table className="summary-table">
        <thead>
          <tr>
            <th />
            {tableau.libelleColonnes.map((c, j) => (
              <th key={j}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableau.libelleLignes.map((label, i) => (
            <tr key={i}>
              <td>{label}</td>
              {tableau.cellules[i].map((v, j) => (
                <td key={j}>{v ?? "?"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Écran GÉNÉRIQUE à N champs texte libre (1 à 5) pour `6gen32` — même patron que
 * `EtapeChampsProbabilitesEnsembles.tsx` (6gen30), copié plutôt qu'importé (chaque générateur garde
 * son propre écran, voir CLAUDE.md). Étend le patron avec une table OPTIONNELLE en lecture seule
 * (`tableauDonnees`, famille B). L'unique écran à choix (`bIndepEcran2`) est rendu par
 * `EtapeChoixIndependanceBayes`. `App6gen32.tsx` le rend avec une `key` qui change à chaque écran ET
 * à chaque nouvel exercice (« Générer », « Nouvel exercice ») : les champs repartent vides. */
export function EtapeChampsIndependanceBayes({ consigneGenerale, blocDonnees, tableauDonnees, consigneEcran, champs, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const toutRempli = valeurs.every((v) => v.trim() !== "");

  const saisie = useTentativeLisible();
  function valider() {
    if (!toutRempli) return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const messageIllisibleSoumis = diagnostiquer(valeurs) === "parse_error" ? messageIllisibleChamps(champs.map((c) => c.placeholder)) : null;
    saisie.essayer(messageIllisibleSoumis, () => {});
    if (messageIllisibleSoumis) return;
    onValider(valeurs);
  }

  function changer(index: number, valeur: string) {
    setValeurs((prev) => prev.map((v, i) => (i === index ? valeur : v)));
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={<RenduFragments fragments={consigneGenerale} />}
        blocDonnees={
          <>
            {blocDonnees.length > 0 && (
              <div className="equation-box">
                <div className="equation-box-donnees">
                  {blocDonnees.map((frag, i) => (
                    <Katex key={i} expression={frag} block />
                  ))}
                </div>
              </div>
            )}
            {tableauDonnees && <TableAffichage tableau={tableauDonnees} />}
          </>
        }
      />
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      <div className={`field-row ${champs.length > 3 ? "field-row-wrap" : ""}`}>
        {champs.map((champ, i) => (
          <div className={champs.length > 1 ? "field field-inline" : "field"} key={i}>
            <label className="field-label field-label-minuscule">{champ.label}</label>
            <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} value={valeurs[i]} placeholder={champ.placeholder} onChange={(e) => changer(i, e.target.value)} />
          </div>
        ))}
      </div>
      {niveauAide >= 1 && (
        <div className="aide-5e">
          <p><TexteInsistance texte={aideNiveau1.texte} /></p>
          {aideNiveau1.latex && <Katex expression={aideNiveau1.latex} block />}
          {niveauAide >= 2 && (
            <>
              <p><TexteInsistance texte={aideNiveau2.texte} /></p>
              {aideNiveau2.latex && <Katex expression={aideNiveau2.latex} block />}
            </>
          )}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!toutRempli} onClick={valider}>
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
