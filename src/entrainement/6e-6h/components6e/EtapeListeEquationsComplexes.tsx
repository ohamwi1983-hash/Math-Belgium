import { useState } from "react";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import { Katex } from "../components/Katex";
import { RenduFragments } from "../components/RenduFragments";
import type { StatutVerification } from "../moteur/statutVerification";
import { formatMessageErreur } from "../ui/messageErreur";
import type { AideAvecLatex, FragmentConsigne } from "../ui6e/formatEquationsComplexes";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  consigneEcran: FragmentConsigne[];
  /** Nombre de valeurs RÉELLEMENT attendu par cet écran précis (2 ou 4 selon la famille/écran —
   * voir `ui6e/formatEquationsComplexes.ts`, `nombreCibleEnsemble`) — démarre à CE nombre (jamais
   * moins : piège central de plusieurs familles, ex. famille E écran 3, une équation quartique
   * réductible produit TOUJOURS le nombre de racines annoncé, jamais moins). */
  nombreCible: number;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  diagnostiquer: (textes: string[]) => StatutVerification;
  /** Contrôle de saisie AVANT soumission (`moteur6e/saisieComplexe.ts`) : un message renvoyé est
   * affiché et la saisie n'est PAS soumise — aucune tentative consommée. */
  prevalider?: (textes: string[]) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran add-as-needed GÉNÉRIQUE (ensemble de N racines/valeurs complexes, ordre indifférent) pour
 * `6gen36` — mirroir `EtapeRacinesAffixesRacines.tsx` (6gen35), généralisé au nombre de valeurs
 * CIBLE (2 pour cEcran2/dEcran2/dEcran3/eEcran2/fEcran4, 4 pour eEcran3/fEcran5 — jamais un nombre
 * fixe codé en dur ici, contrairement à 6gen35 qui n'avait qu'un seul cas à 2). Démarre à
 * `nombreCible` lignes (PAS moins — piège central de la famille E/l'écran 5 de F, voir en-tête de
 * la prop `nombreCible`), une croix rouge `×` pour retirer une ligne (jamais un bouton texte
 * "Retirer"), jusqu'à `nombreCible+2` lignes (marge pour corriger une saisie sans tout effacer).
 * `App6gen36.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeListeEquationsComplexes({ consigneGenerale, blocDonnees, consigneEcran, nombreCible, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, prevalider, validation}: Props) {
  const [lignes, setLignes] = useState<string[]>(() => Array.from({ length: nombreCible }, () => ""));
  const maxLignes = nombreCible + 2;
  const montrerErreurs = tentativesUtilisees > 0;
  const [messageSaisie, setMessageSaisie] = useState<string | null>(null);
  // `parse_error` ne peut plus résulter d'une tentative (refusée avant soumission) : jamais le
  // message générique « "*" entre un nombre et une variable », faux pour ces saisies.
  const statutBrut = montrerErreurs ? diagnostiquer(lignes) : null;
  const dernierStatut = statutBrut === "parse_error" ? null : statutBrut;
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");

  function ajouterLigne() {
    if (lignes.length >= maxLignes) return;
    setLignes((arr) => [...arr, ""]);
    setMessageSaisie(null);
  }
  function retirerLigne(i: number) {
    setLignes((arr) => arr.filter((_, j) => j !== i));
    setMessageSaisie(null);
  }
  function modifierLigne(i: number, valeur: string) {
    setLignes((arr) => arr.map((v, j) => (j === i ? valeur : v)));
    setMessageSaisie(null);
  }
  function valider() {
    if (!complet) return;
    // Sans contrôle propre à l'écran : une saisie illisible est refusée ici (message propre aux cases, aucune tentative).
    const refus = prevalider?.(lignes) ?? (diagnostiquer(lignes) === "parse_error" ? messageIllisible("Nombre complexe non reconnu : écris chaque solution sous la forme a+bi", "3−2i ou −1/2+5i") : null);
    setMessageSaisie(refus);
    if (refus) return;
    onValider(lignes);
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
      <div className="contenu-conditionnel">
        {lignes.map((ligne, i) => (
          <div key={i}>
            <ApercuExpressionLatex texte={ligne} />
            <div className="field-row">
              <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} value={ligne} placeholder="a+bi" onChange={(e) => modifierLigne(i, e.target.value)} />
              {lignes.length > 1 && (
                <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${i + 1}`} onClick={() => retirerLigne(i)}>
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        {lignes.length < maxLignes && (
          <button type="button" className="btn" onClick={ajouterLigne}>
            + Ajouter une valeur
          </button>
        )}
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
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        {messageSaisie && (
          <p className="alert-error" role="alert">
            {messageSaisie}
          </p>
        )}
        {!messageSaisie && montrerErreurs && (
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
