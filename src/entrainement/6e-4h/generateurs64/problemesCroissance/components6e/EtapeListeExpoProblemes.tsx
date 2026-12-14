// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeListeExpoProblemes.tsx` (64gen11, « Fonctions exponentielles et logarithmes »).
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import type { FragmentConsigne } from "../ui6e/formatExponentiellesProblemes";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { AidesExpo, MESSAGES_ILLISIBLE_EXPO, MessageRetour, tousLisibles, useTentativeLisible } from "../../../../6e-6h/components6e/RetourSaisieExpo";
import type { PropsRetourChamp } from "../../../../6e-6h/components6e/RetourSaisieExpo";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Props extends PropsRetourChamp<string[]> {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  consigneEcran: FragmentConsigne[];
  placeholder: string;
  labelAjout: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE add-as-needed (1 à 3 valeurs numériques) — famille C écran 3 uniquement (le
 * nombre de temps demandés est variable d'un tirage à l'autre, 1 à 3, voir `familles/C.ts`).
 * Copié-adapté de `components5e/EtapeListeNombresEtudeComplete.tsx` (croix rouge `×` pour retirer
 * une ligne, jamais un bouton texte "Retirer" — convention CLAUDE.md, contrairement à l'ancien
 * `components6e/EtapeListeEquExpo.tsx` de 6gen9). Toujours AU MOINS 1 ligne (jamais de gate
 * "aucune valeur" ici, contrairement à `EtapeListeEquExpo` — la famille C écran 3 a toujours au
 * moins 1 temps demandé).
 */
export function EtapeListeExpoProblemes({ consigneGenerale, blocDonnees, consigneEcran, placeholder, labelAjout, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, lire, messageIllisible, cible}: Props) {
  const [lignes, setLignes] = useState<string[]>([""]);
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<string[]>();
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");

  function ajouterLigne() {
    if (lignes.length >= 3) return;
    setLignes((arr) => [...arr, ""]);
  }
  function retirerLigne(i: number) {
    setLignes((arr) => arr.filter((_, j) => j !== i));
  }
  function modifierLigne(i: number, valeur: string) {
    setLignes((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  function valider() {
    if (!complet) return;
    retour.tenter(lignes, tousLisibles(lire, lignes), onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={<RenduFragments fragments={consigneGenerale} />}
        blocDonnees={
          <div className="equation-box">
            <div className="equation-box-donnees">
              {blocDonnees.map((frag, i) => (
                <Katex key={i} expression={frag} />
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
          <div key={i} className="field-row">
            <input type="text" className={`text-input ${montrerErreurs && retour.soumise !== null && retour.soumise.join("\u0000") === lignes.join("\u0000") ? "is-erronee" : ""}`} value={ligne} placeholder={placeholder} onChange={(e) => modifierLigne(i, e.target.value)} />
            {lignes.length > 1 && (
              <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => retirerLigne(i)}>
                ×
              </button>
            )}
          </div>
        ))}
        {lignes.length < 3 && (
          <button type="button" className="btn" onClick={ajouterLigne}>
            {labelAjout}
          </button>
        )}
      </div>
      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
