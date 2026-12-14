// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeRacinesCalculAires.tsx` (64gen22, « Intégrales et primitives ») :
// seul écart, une saisie illisible refusée sans tentative (prop `diagnostiquer`).
import { useState } from "react";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { AideAvecLatex, FragmentConsigne } from "../../../../6e-6h/ui6e/formatCalculAires";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../../../components/saisieIllisible";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { evaluerValeurExponentielle } from "../../../../6e-6h/moteur6e/expressionExponentielle";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  consigneEcran: FragmentConsigne[];
  placeholder: string;
  labelAjout: string;
  nombreInitial: number;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (textes: string[]) => void;
  /** 6e (4h) : diagnostic de l'écran — une saisie illisible (`parse_error`) est refusée SANS tentative, message au gabarit. */
  diagnostiquer?: (textes: string[]) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE add-as-needed pour les écrans "racines" de `6gen26` (bEcran1 : 2 racines, cEcran1
 * : 3 racines, dEcran1 : 2 racines) — copié-adapté de `EtapeListeEquationsExpLog.tsx` (6gen14, voir
 * en-tête de ce fichier pour le patron d'origine), SANS le toggle "aucune solution" (les racines
 * existent toujours par construction pour ce générateur — jamais 0 solution) : une croix rouge `×`
 * pour retirer une ligne (jamais un bouton texte "Retirer", convention CLAUDE.md), jusqu'à 6 lignes.
 * Réutilisé PAR les 3 familles B/C/D de CE générateur (jamais par un autre générateur — "reuse ta
 * propre famille C pour ta propre famille B", point 6 des clarifications de la spec).
 * `App6gen26.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeRacinesCalculAires({ consigneGenerale, blocDonnees, consigneEcran, placeholder, labelAjout, nombreInitial, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [lignes, setLignes] = useState<string[]>(() => Array.from({ length: nombreInitial }, () => ""));
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");

  function ajouterLigne() {
    if (lignes.length >= 6) return;
    setLignes((arr) => [...arr, ""]);
  }
  function retirerLigne(i: number) {
    setLignes((arr) => arr.filter((_, j) => j !== i));
  }
  function modifierLigne(i: number, valeur: string) {
    setLignes((arr) => arr.map((v, j) => (j === i ? valeur : v)));
  }
  // 6e (4h) (64gen22) : une valeur illisible est refusée SANS tentative, message au gabarit (en 6gen26, elle comptait comme
  // une réponse fausse — défaut de l'original, non corrigé en 6e (6h)) — même lecture que la vérification de l'écran
  // (`diagnostiquerEnsembleValeurs` : chaque valeur par `evaluerValeurExponentielle`).
  const saisie = useTentativeLisible();
  function valider() {
    if (!complet) return;
    const illisible = lignes.some((l) => evaluerValeurExponentielle(l) === null) || diagnostiquer?.(lignes) === "parse_error" ? messageIllisibleSelonPlaceholder(placeholder) : null;
    saisie.essayer(illisible, () => {});
    if (illisible) return;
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
              <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} value={ligne} placeholder={placeholder} onChange={(e) => modifierLigne(i, e.target.value)} />
              {lignes.length > 1 && (
                <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${i + 1}`} onClick={() => retirerLigne(i)}>
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        {lignes.length < 6 && (
          <button type="button" className="btn" onClick={ajouterLigne}>
            {labelAjout}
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
