import { useState } from "react";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import { Katex } from "../components/Katex";
import { RenduFragments } from "../components/RenduFragments";
import type { StatutVerification } from "../moteur/statutVerification";
import { formatMessageErreur } from "../ui/messageErreur";
import type { AideAvecLatex, ChampDef, FragmentConsigne } from "../ui6e/formatEquationsComplexes";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { messageIllisibleChamps } from "../../components/saisieIllisible";

/** Vrai si le placeholder NE représente PAS un simple nombre isolé (entier/décimal, signe
 * optionnel) — distingue un champ purement réel (ex. "x =", "r₁ =") d'un champ complexe/composé
 * (ex. "z =", "Quotient (polynôme en z) ="). Différencie aussi 2 usages du MÊME label selon la
 * famille (ex. "Δ =" réel en famille C, placeholder "-16", vs complexe en famille D, placeholder
 * "-3+4i") — CLAUDE.md, règle de câblage `ApercuExpressionLatex`. */
function champEstCompose(placeholder?: string): boolean {
  const valeur = (placeholder ?? "").replace(/^ex\s*:\s*/i, "").trim();
  return valeur !== "" && !/^-?\d+([.,]\d+)?$/.test(valeur);
}

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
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
  /** Contrôle de saisie AVANT soumission (`moteur6e/saisieComplexe.ts`) : un message renvoyé est
   * affiché et la saisie n'est PAS soumise — aucune tentative consommée. */
  prevalider?: (valeurs: string[]) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à N champs texte libre (1 à 3) pour `6gen36` — mirroir
 * `EtapeChampsAffixesRacines.tsx` (6gen35), copié plutôt qu'importé (convention CLAUDE.md, "un
 * motif nouveau se réplique à la main plutôt que d'être extrait"). Utilisé par les écrans à saisie
 * libre à arité FIXE : aSansEcran1 (1), aAvecEcran2 (3), bEcran2/cEcran1/dEcran1/fEcran1/fEcran2
 * (1), fEcran3 (2). Structure d'écran imposée par CLAUDE.md (consigne générale → bloc données →
 * bloc de travail) conservée à l'identique. `App6gen36.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeChampsEquationsComplexes({ consigneGenerale, blocDonnees, consigneEcran, champs, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, prevalider, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  const montrerErreurs = tentativesUtilisees > 0;
  const [messageSaisie, setMessageSaisie] = useState<string | null>(null);
  // `parse_error` ne peut plus résulter d'une tentative (refusée avant soumission) : jamais le
  // message générique « "*" entre un nombre et une variable », faux pour ces saisies.
  const statutBrut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const dernierStatut = statutBrut === "parse_error" ? null : statutBrut;
  const toutRempli = valeurs.every((v) => v.trim() !== "");

  function valider() {
    if (!toutRempli) return;
    // Sans contrôle propre à l'écran : une saisie illisible est refusée ici (message propre aux cases, aucune tentative).
    const refus = prevalider?.(valeurs) ?? (diagnostiquer(valeurs) === "parse_error" ? messageIllisibleChamps(champs.map((c) => c.placeholder)) : null);
    setMessageSaisie(refus);
    if (refus) return;
    onValider(valeurs);
  }

  function changer(index: number, valeur: string) {
    setValeurs((prev) => prev.map((v, i) => (i === index ? valeur : v)));
    setMessageSaisie(null);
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
      {champs.map((champ, i) => champEstCompose(champ.placeholder) && <ApercuExpressionLatex key={i} texte={valeurs[i]} label={champ.label} />)}
      <div className={`field-row ${champs.length > 1 ? "field-row-wrap" : ""}`}>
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
