import { useState } from "react";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import { Katex } from "../components/Katex";
import { RenduFragments } from "../components/RenduFragments";
import type { AideAvecLatex, FragmentConsigne } from "../ui6e/formatHyperboliques";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../4e/components/RetourSaisie";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  etatActuel: string[] | null;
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
  /** Message d'erreur pour la DERNIÈRE saisie soumise (syntaxe, valeur approchée, ou simple
   * « incorrect ») — construit par l'appelant, qui connaît la cible. */
  messageErreur: (textes: string[], tentativesUtilisees: number, tentativesMax: number) => string;
  /** Facultatif : message d'une saisie ILLISIBLE (rien n'est transmis, aucune tentative) ; `null` si lisible. */
  illisible?: (textes: string[]) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE add-as-needed (1 À 2 valeurs — jamais 0, jamais plus de 2) — famille B écran 2
 * de `6gen19` uniquement (1 valeur pour "trouver ch", 1 ou 2 pour "trouver sh" selon qu'un signe de
 * x0 est précisé). Copié-adapté de `EtapeListeExpoProblemes.tsx` (`6gen12`, plafond changé de 3 à
 * 2) — croix rouge `×` pour retirer une ligne (jamais un bouton texte "Retirer", convention
 * CLAUDE.md), aucune gate "Pas de solution" ici (toujours au moins 1 valeur pour cette famille).
 * `App6gen19.tsx` doit le rendre avec `key={phase}`.
 */
export function EtapeListeValeursHyperboliques({ consigneGenerale, blocDonnees, etatActuel, consigneEcran, placeholder, labelAjout, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, messageErreur, illisible, validation}: Props) {
  const [lignes, setLignes] = useState<string[]>([""]);
  /** Dernière saisie SOUMISE — une ligne n'est rouge que tant qu'elle reste identique à sa valeur
   * soumise (jamais pendant que l'élève tape une nouvelle réponse). */
  const [lignesSoumises, setLignesSoumises] = useState<string[] | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const refuse = (montrerErreurs || validation?.revele === true) && lignesSoumises !== null;
  const complet = lignes.length > 0 && lignes.every((l) => l.trim() !== "");
  const saisie = useTentativeLisible();

  function ajouterLigne() {
    if (lignes.length >= 2) return;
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
    const refus = illisible?.(lignes) ?? null;
    saisie.essayer(refus, () => {});
    if (refus) return;
    setLignesSoumises(lignes);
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
                <Katex key={i} expression={frag} />
              ))}
            </div>
          </div>
        }
      />
      {etatActuel && (
        <div className="etat-actuel-box">
          <div className="etat-actuel-box-termes">
            {etatActuel.map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        </div>
      )}
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      <div className="contenu-conditionnel">
        {lignes.map((ligne, i) => (
          <div key={i}>
            <ApercuExpressionLatex texte={ligne} />
            <div className="field-row">
              <input type="text" className={`text-input ${refuse && lignesSoumises?.[i] === ligne ? "is-erronee" : ""}`} value={ligne} placeholder={placeholder} readOnly={!!validation} aria-label={`Valeur ${i + 1}`} onChange={(e) => modifierLigne(i, e.target.value)} />
              {lignes.length > 1 && !validation && (
                <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${i + 1}`} onClick={() => retirerLigne(i)}>
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        {lignes.length < 2 && !validation && (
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
        ) : montrerErreurs && lignesSoumises !== null && (
          <p className="alert-error" role="alert">
            {messageErreur(lignesSoumises, tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
