// Copie 6e (4h) de `6e-6h/components6e/EtapeChampsTiragesArbres.tsx` (64gen61 ← 6gen31, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { expressionLibreVersLatex } from "../../../../6e-6h/ui/formatExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import type { AideAvecLatex, ChampDef, FragmentConsigne } from "../ui/formatTiragesArbres";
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
  /** Figure affichée entre le bloc données et la consigne d'écran (arbre pondéré, famille D). */
  illustration?: ReactNode;
}

/**
 * Écran GÉNÉRIQUE à N champs texte libre (1 à 2) pour `6gen31` — même patron que
 * `EtapeChampsProbabilitesEnsembles.tsx` (6gen30), copié plutôt qu'importé (chaque générateur garde
 * sa propre pile de présentation, CLAUDE.md). Structure d'écran imposée par CLAUDE.md (consigne
 * générale → bloc données → bloc de travail) conservée à l'identique. Sert
 * INDIFFÉREMMENT un champ numérique (la plupart des écrans) ou un champ "équation" texte libre
 * (`cEcran1` de la famille C) — le `diagnostiquer`/`onValider` fournis par l'appelant savent déjà
 * quoi faire de chaque valeur, ce composant reste agnostique du contenu. `App6gen31.tsx` doit le
 * rendre avec une `key` qui change à chaque écran ET à chaque nouvel exercice (remet les champs à
 * vide, y compris après « Générer » sur la même phase). */
/** Aperçu LaTeX en direct d'une saisie (expression ou équation), virgule décimale française
 * (audit 6e ch. 6 : l'aperçu partagé affichait « 0.5 »). Même comportement que
 * `components/ApercuExpressionLatex` : pendant la frappe, le dernier rendu valide reste affiché,
 * assombri. */
function ApercuSaisie({ texte: saisie, label }: { texte: string; label: string }) {
  const [dernierRenduValide, setDernierRenduValide] = useState<string | null>(null);
  let renduCourant: string | null;
  try {
    renduCourant = saisie.trim() === "" ? null : expressionLibreVersLatex(saisie).replace(/(\d)\.(\d)/g, "$1{,}$2");
  } catch {
    renduCourant = null;
  }
  useEffect(() => {
    if (renduCourant !== null) setDernierRenduValide(renduCourant);
    else if (saisie.trim() === "") setDernierRenduValide(null);
  }, [renduCourant, saisie]);
  if (dernierRenduValide === null) return null;
  return (
    <div className={`apercu-expression-latex contenu-conditionnel${renduCourant === null ? " apercu-expression-latex-perime" : ""}`}>
      <span className="apercu-expression-latex-label">{label}</span>
      <Katex expression={dernierRenduValide} />
    </div>
  );
}

export function EtapeChampsTiragesArbres({ consigneGenerale, blocDonnees, consigneEcran, champs, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation, illustration }: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  const montrerErreurs = tentativesUtilisees > 0;
  // Champs en rouge seulement tant que l'écran est ouvert, ou s'il s'est clos sur la réponse révélée.
  const champsErrones = montrerErreurs && (!validation || validation.revele);
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const toutRempli = valeurs.every((v) => v.trim() !== "");
  const empiles = champs.some((c) => c.pleineLargeur);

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
          <div className="equation-box">
            <div className="equation-box-donnees">
              {blocDonnees.map((frag, i) => (
                <Katex key={i} expression={frag} block />
              ))}
            </div>
          </div>
        }
      />
      {illustration}
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      {empiles ? (
        champs.map((champ, i) => (
          <div className="field" key={i}>
            {champ.apercu && <ApercuSaisie texte={valeurs[i]} label={champ.label} />}
            <label className="field-label field-label-minuscule" htmlFor={`champ-6gen31-${i}`}>
              {champ.label}
            </label>
            <input id={`champ-6gen31-${i}`} type="text" className={`text-input ${champsErrones ? "is-erronee" : ""}`} value={valeurs[i]} placeholder={champ.placeholder} disabled={!!validation} onChange={(e) => changer(i, e.target.value)} />
          </div>
        ))
      ) : (
        <>
          {champs.map((champ, i) => (champ.apercu ? <ApercuSaisie key={i} texte={valeurs[i]} label={champ.label} /> : null))}
          <div className={`field-row ${champs.length > 2 ? "field-row-wrap" : ""}`}>
            {champs.map((champ, i) => (
              <div className={champs.length > 1 ? "field field-inline" : "field"} key={i}>
                <label className="field-label field-label-minuscule" htmlFor={`champ-6gen31-${i}`}>
                  {champ.label}
                </label>
                <input id={`champ-6gen31-${i}`} type="text" className={`text-input ${champsErrones ? "is-erronee" : ""}`} value={valeurs[i]} placeholder={champ.placeholder} disabled={!!validation} onChange={(e) => changer(i, e.target.value)} />
              </div>
            ))}
          </div>
        </>
      )}
      {/* 6e (4h) : précision acceptée sous les champs (le placeholder est un exemple « ex : … »). */}
      {!validation && champs[0]?.precision && (
        <p className="prompt-text" style={{ fontSize: "0.85rem", opacity: 0.8 }}>
          {champs[0].precision}
        </p>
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
