import { useState } from "react";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import { Katex } from "../components/Katex";
import type { StatutVerification } from "../moteur/statutVerification";
import { formatMessageErreur } from "../ui/messageErreur";
import type { AideAvecLatex, ChampDef, FragmentConsigne } from "../ui6e/formatFormeTrigonometrique";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { RenduFragments } from "../components/RenduFragments";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../4e/components/RetourSaisie";
import { messageIllisibleChamps } from "../../components/saisieIllisible";

/** Vrai si le placeholder NE représente PAS un simple nombre isolé (entier/décimal, signe
 * optionnel) — distingue un champ toujours réel (ex. "k =", "cos =") d'un champ composé (ex.
 * "θ =", placeholder "pi/3" ; "r =", composé SEULEMENT en famille C, placeholder "sqrt(2)", réel en
 * familles A/B, placeholder "2"). "Résultat =" est TOUJOURS considéré composé même quand
 * l'exemple statique choisi est réel pur (famille E, "ex : -1") — le résultat général reste
 * complexe (cos+isin) — CLAUDE.md, règle de câblage `ApercuExpressionLatex`. */
function champEstCompose(champ: ChampDef): boolean {
  if (champ.label === "Résultat =") return true;
  const valeur = (champ.placeholder ?? "").replace(/^ex\s*:\s*/i, "").trim();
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
  /** Message bloquant qui NE consomme PAS de tentative (saisie illisible, degrés, angle non réduit
   * alors que la consigne l'exige, valeur approchée) — audit 6e ch. 5, points 3/B et 10. */
  controleAvantSoumission?: (valeurs: string[]) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à N champs texte libre (1 à 4) pour `6gen37` — mirroir
 * `EtapeChampsNombresComplexes.tsx` (6gen34) : tous les écrans à SAISIE LIBRE de ce générateur
 * (tous sauf `dEcran2`, un écran de CHOIX — voir `EtapeChoixCongruenceFormeTrigonometrique.tsx`)
 * passent par ce composant. Structure d'écran imposée par CLAUDE.md (consigne générale → bloc
 * données → état actuel → bloc de travail) conservée à l'identique. `App6gen37.tsx` doit le rendre
 * avec `key={phase}`.
 */
export function EtapeChampsFormeTrigonometrique({ consigneGenerale, blocDonnees, consigneEcran, champs, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, controleAvantSoumission, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => champs.map(() => ""));
  const [messageForme, setMessageForme] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const toutRempli = valeurs.every((v) => v.trim() !== "");

  const saisie = useTentativeLisible();
  function valider() {
    if (!toutRempli) return;
    const message = controleAvantSoumission?.(valeurs) ?? null;
    setMessageForme(message);
    if (message) return;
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
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      {champs.map((champ, i) => champEstCompose(champ) && <ApercuExpressionLatex key={i} texte={valeurs[i]} label={champ.label} />)}
      {/* `field-row-wrap` dès 2 champs INDÉPENDANTS côte à côte (jusqu'à 4 pour la famille B, écran
       * 1, produit/quotient) — même piège/fix déjà documenté CLAUDE.md ("Débordement horizontal"),
       * voir `EtapeChampsNombresComplexes.tsx`. */}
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
        {messageForme && (
          <p className="alert-error" role="alert">
            {messageForme}
          </p>
        )}
        {saisie.message && !messageForme ? (
          <MessageIllisible message={saisie.message} />
        ) : !messageForme && montrerErreurs && (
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
