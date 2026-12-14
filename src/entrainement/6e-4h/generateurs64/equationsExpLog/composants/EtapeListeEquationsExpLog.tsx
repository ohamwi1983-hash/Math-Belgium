// Copie 6e (4h) de `6e-6h/components6e/EtapeListeEquationsExpLog.tsx` (64gen5 ← 6gen14, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { FragmentConsigne } from "../ui/formatEquationsExpLog";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../../../components/saisieIllisible";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { evaluerValeurExponentielle } from "../../../../6e-6h/moteur6e/expressionExponentielle";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  consigneEcran: FragmentConsigne[];
  placeholder: string;
  labelAjout: string;
  labelAucune: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** 6e (4h) : diagnostic de la vérification de l'écran ; `parse_error` = saisie refusée sans tentative. */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE add-as-needed (0 à 3 valeurs) pour `6gen14` — familles C (écrans 2/3), E (écran
 * 3), F (écran 3). Croix rouge `×` pour retirer une ligne (jamais un bouton texte "Retirer",
 * convention CLAUDE.md) + gate "Pas de solution" (0 valeur possible — familles C/E, jamais F qui a
 * toujours 2 valeurs) — copié-adapté de `EtapeListeEquExpo.tsx` (6gen9, gate 0 valeur) et
 * `EtapeListeExpoProblemes.tsx` (6gen12, croix rouge), les 2 mécaniques réunies ici. `App6gen14.tsx`
 * doit le rendre avec `key={phase}`.
 */
export function EtapeListeEquationsExpLog({ consigneGenerale, blocDonnees, consigneEcran, placeholder, labelAjout, labelAucune, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [aucune, setAucune] = useState(false);
  const [lignes, setLignes] = useState<string[]>([""]);
  /** Dernière liste SOUMISE — les champs ne sont rouges que tant qu'ils la contiennent encore. */
  const [lignesSoumises, setLignesSoumises] = useState<string[] | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const erronee = montrerErreurs && lignesSoumises !== null && lignesSoumises.length === lignes.length && lignesSoumises.every((l, i) => l === lignes[i]);
  const complet = aucune || (lignes.length > 0 && lignes.every((l) => l.trim() !== ""));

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
  function basculerAucune() {
    setAucune((v) => !v);
  }
  // 6e (4h) (64gen5) : une valeur illisible est refusée SANS tentative, message au gabarit (en 6gen14, elle comptait comme
  // une réponse fausse) — même lecture que la vérification de l'écran : chaque valeur par `evaluerValeurExponentielle`
  // (comme `diagnostiquerEnsembleValeurs`), et `parse_error` du diagnostic de l'écran.
  const saisie = useTentativeLisible();
  function valider() {
    if (!complet) return;
    const illisible = !aucune && (lignes.some((l) => evaluerValeurExponentielle(l) === null) || diagnostiquer?.(lignes) === "parse_error") ? messageIllisibleSelonPlaceholder(placeholder) : null;
    saisie.essayer(illisible, () => {});
    if (illisible) return;
    setLignesSoumises(lignes);
    onValider(aucune ? [] : lignes);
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
      <button type="button" className={`btn ${aucune ? "toggle-active" : ""}`} onClick={basculerAucune}>
        {labelAucune}
      </button>
      {!aucune && (
        <div className="contenu-conditionnel">
          {lignes.map((ligne, i) => (
            <div key={i}>
              <ApercuExpressionLatex texte={ligne} />
              <div className="field-row">
                <input type="text" className={`text-input ${erronee ? "is-erronee" : ""}`} value={ligne} placeholder={placeholder} onChange={(e) => modifierLigne(i, e.target.value)} />
                {lignes.length > 1 && (
                  <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${i + 1}`} onClick={() => retirerLigne(i)}>
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
          {lignes.length < 3 && (
            <button type="button" className="btn" onClick={ajouterLigne}>
              {labelAjout}
            </button>
          )}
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
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : (
          montrerErreurs && (
            <p className="alert-error" role="alert">
              Incorrect — tentative {tentativesUtilisees}/{tentativesMax}, réessaie.
            </p>
          )
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
