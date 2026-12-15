// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeListeConfigurationsProbabilitesProblemes.tsx` (64gen64, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import type { AideAvecLatex, FragmentConsigne } from "../ui6e/formatProbabilitesProblemes";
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
  placeholder: string;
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

/** Écran "liste de configurations" (add-as-needed, taille VARIABLE) pour `6gen33`, famille C écran 1
 * UNIQUEMENT — pattern "pas de X / bouton d'ajout" imposé par CLAUDE.md pour tout ensemble de taille
 * variable choisie par l'élève (ici : combien de configurations distinctes existent pour « exactement k
 * éléments concernés parmi 3 », l'élève doit le déterminer lui-même). Même mécanique à 3 états que la liste
 * "prive_points" d'`EnsembleReelGuideBuilder.tsx` (croix rouge `×` pour retirer, jamais un bouton
 * texte "Retirer" — CLAUDE.md), adaptée en écran autonome (son propre bouton "Valider"/aide, pas un
 * sous-composant remonté par `onChange`). `App6gen33.tsx` le rend avec une `key` propre à l'écran et à l'exercice. */
export function EtapeListeConfigurationsProbabilitesProblemes({ consigneGenerale, blocDonnees, consigneEcran, placeholder, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>([""]);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs ? diagnostiquer(valeurs) : null;
  const toutRempli = valeurs.length > 0 && valeurs.every((v) => v.trim() !== "");

  const saisie = useTentativeLisible();
  function valider() {
    if (!toutRempli) return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const messageIllisibleSoumis = diagnostiquer(valeurs) === "parse_error" ? messageIllisibleChamps(valeurs.map(() => placeholder)) : null;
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
          blocDonnees.length > 0 ? (
            <div className="equation-box">
              <div className="equation-box-donnees">
                {blocDonnees.map((frag, i) => (
                  <Katex key={i} expression={frag} block />
                ))}
              </div>
            </div>
          ) : null
        }
      />
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      <div className="liste-morceaux contenu-conditionnel">
        {valeurs.map((v, i) => (
          <div key={i} className="liste-morceaux-ligne">
            <input type="text" className={`text-input ${montrerErreurs ? "is-erronee" : ""}`} placeholder={placeholder} value={v} onChange={(e) => changer(i, e.target.value)} />
            {valeurs.length > 1 && (
              <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la configuration ${i + 1}`} onClick={() => setValeurs((prev) => prev.filter((_, j) => j !== i))}>
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn liste-morceaux-ajouter" onClick={() => setValeurs((prev) => [...prev, ""])}>
          + Ajouter une configuration
        </button>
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
