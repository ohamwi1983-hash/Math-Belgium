// Copie 6e (4h) de `6e-6h/components6e/EtapeChampsProbabilitesEnsembles.tsx` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import type { AideAvecLatex, ChampDef, ContenuCaseTableau, FragmentConsigne, TableauSaisie } from "../ui/formatProbabilitesEnsembles";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  consigneEcran: FragmentConsigne[];
  champs: ChampDef[];
  /** Tableau à double entrée (écran 1 de la famille A) : les champs qu'il référence sont rendus
   * dans ses cases, les autres au-dessus, en ligne. */
  tableau?: TableauSaisie | null;
  /** Figure HTML autonome (famille C : diagramme de Venn à trois ensembles, zones déjà trouvées
   * écrites, les autres « ? »), sous la consigne. */
  figureHtml?: string | null;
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

/**
 * Écran GÉNÉRIQUE à N champs texte libre (1 à 5) pour `6gen30` — même patron que
 * `EtapeChampsCalculPrimitives.tsx` (6gen23), copié plutôt qu'importé (fondation d'un nouveau
 * chapitre, aucun couplage entre chapitres). Structure d'écran imposée par CLAUDE.md (consigne
 * générale → bloc données → bloc de travail) conservée à l'identique.
 * `App6gen30.tsx` doit le rendre avec `key={`${generation}-${phase}`}` (remet les champs à vide à
 * chaque écran ET à chaque nouvel exercice, même variante forcée). */
export function EtapeChampsProbabilitesEnsembles({ consigneGenerale, blocDonnees, consigneEcran, champs, tableau, figureHtml, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  /** Saisie illisible refusée SANS consommer de tentative (règle commune des générateurs). */
  const [illisible, setIllisible] = useState(false);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const toutRempli = valeurs.every((v) => v.trim() !== "");

  function valider() {
    if (!toutRempli) return;
    if (diagnostiquer(valeurs) === "parse_error") {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    onValider(valeurs);
  }

  function changer(index: number, valeur: string) {
    setValeurs((prev) => prev.map((v, i) => (i === index ? valeur : v)));
    setIllisible(false);
  }

  const dansTableau = new Set(tableau ? tableau.cases.flat().flatMap((c) => (c.type === "champ" ? [c.index] : [])) : []);
  const horsTableau = champs.map((_, i) => i).filter((i) => !dansTableau.has(i));

  function rendreCase(contenu: ContenuCaseTableau) {
    if (contenu.type === "fixe") return <Katex expression={contenu.latex} />;
    const i = contenu.index;
    return (
      <input
        type="text"
        aria-label={champs[i].label.replace(/\s*=\s*$/, "")}
        className={`text-input ${montrerErreurs ? "is-erronee" : ""}`}
        value={valeurs[i]}
        placeholder={champs[i].placeholder}
        disabled={!!validation}
        onChange={(e) => changer(i, e.target.value)}
      />
    );
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={<RenduFragments fragments={consigneGenerale} />}
        blocDonnees={
          <div className="equation-box">
            <div className="equation-box-donnees">
              {blocDonnees.map((frag, i) => (
                <Katex key={i} expression={frag} block />
              ))}
            </div>
          </div>
        }
      />
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      {figureHtml && <div className="figure-venn-6gen30" style={{ maxWidth: "100%", overflowX: "auto" }} dangerouslySetInnerHTML={{ __html: figureHtml }} />}
      {horsTableau.length > 0 && (
        <div className={`field-row ${horsTableau.length > 3 ? "field-row-wrap" : ""}`}>
          {horsTableau.map((i) => (
            <div className={horsTableau.length > 1 ? "field field-inline" : "field"} key={i}>
              <label className="field-label field-label-minuscule">{champs[i].label}</label>
              <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} value={valeurs[i]} placeholder={champs[i].placeholder} disabled={!!validation} onChange={(e) => changer(i, e.target.value)} />
            </div>
          ))}
        </div>
      )}
      {tableau && (
        <div className="summary-table-scroll">
          <table className="summary-table tableau-double-entree-6gen30" style={{ maxWidth: "34rem" }}>
            <thead>
              <tr>
                <th scope="col" />
                {tableau.enTetesColonnes.map((t, j) => (
                  <th scope="col" key={j}>
                    <Katex expression={t} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableau.cases.map((ligne, l) => (
                <tr key={l}>
                  <th scope="row">
                    <Katex expression={tableau.enTetesLignes[l]} />
                  </th>
                  {ligne.map((contenu, c) => (
                    <td key={c}>{rendreCase(contenu)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
        {illisible && (
          <p className="alert-error" role="alert">
            Nombre non reconnu : écris un nombre (entier, fraction, décimal ou pourcentage), par exemple 11/27, 0,407 ou 40,7 %. Cette saisie ne compte pas comme une tentative.
          </p>
        )}
        {montrerErreurs && !illisible && (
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
