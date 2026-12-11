import { useState } from "react";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import { Katex } from "../components/Katex";
import { RenduFragments } from "../components/RenduFragments";
import type { StatutVerification } from "../moteur/statutVerification";
import { formatMessageErreur } from "../ui/messageErreur";
import type { AideAvecLatex, ChampDef, FragmentConsigne } from "../ui6e/formatCalculAires";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { messageIllisibleChamps } from "../../components/saisieIllisible";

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
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
  /** Contrôle AVANT soumission (arrondi refusé quand la forme exacte est exigée, 6gen26 A et 6gen27) :
   * un message renvoyé est affiché et la saisie n'est PAS soumise — aucune tentative consommée. */
  prevalider?: (valeurs: string[]) => string | null;
}

/**
 * Écran GÉNÉRIQUE à N champs (1 à 2) pour `6gen26` — GÉNÉRALISATION de
 * `EtapeChampsCalculPrimitives` (6gen23) qui ajoute un second type de champ, `"choix"` (boutons
 * `.btn.toggle-active`, jamais un texte libre — convention CLAUDE.md "boutons de choix") : les
 * écrans "signe"/"ordre" de ce générateur ne sont jamais de la saisie libre. `champs: ChampDef[]`
 * (voir `ui6e/formatCalculAires.ts`) pilote entièrement le rendu, comme 6gen23. Structure d'écran
 * imposée par CLAUDE.md (consigne générale → bloc données → état actuel → bloc de travail)
 * conservée à l'identique. `App6gen26.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeChampsCalculAires({ consigneGenerale, blocDonnees, consigneEcran, champs, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation, prevalider }: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  const [messageSaisie, setMessageSaisie] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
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
      {champs.map((champ, i) => (champ.type === "texte" ? <ApercuExpressionLatex key={i} texte={valeurs[i]} label={champ.label} /> : null))}
      <div className="field-row">
        {champs.map((champ, i) =>
          champ.type === "choix" ? (
            <div className="field" key={i}>
              <label className="field-label field-label-minuscule">{champ.label}</label>
              <div className="options-grid-compact">
                {(champ.options ?? []).map((option) => (
                  <button key={option.valeur} type="button" className={`btn ${valeurs[i] === option.valeur ? "toggle-active" : ""} ${montrerErreurs && valeurs[i] === option.valeur ? "is-erronee" : ""}`} onClick={() => changer(i, option.valeur)}>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={champs.length > 1 ? "field field-inline" : "field"} key={i}>
              <label className="field-label field-label-minuscule">{champ.labelLatex ? <Katex expression={champ.labelLatex} /> : champ.label}</label>
              <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} value={valeurs[i]} placeholder={champ.placeholder} onChange={(e) => changer(i, e.target.value)} />
            </div>
          ),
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
