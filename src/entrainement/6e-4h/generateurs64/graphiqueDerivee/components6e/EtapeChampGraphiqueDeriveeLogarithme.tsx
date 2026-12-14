// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeChampGraphiqueDeriveeLogarithme.tsx` (64gen10, « Fonctions exponentielles et logarithmes »).
import { useState } from "react";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import type { AideAvecLatex } from "../ui6e/formatGraphiqueDeriveeLogarithme";
import { CONSIGNE_GENERALE } from "../ui6e/formatGraphiqueDeriveeLogarithme";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../../../components/saisieIllisible";

interface Props {
  consigneEcran: string;
  fonctionLatex: string;
  placeholder: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Statut à 3 valeurs de la DERNIÈRE saisie soumise — distingue « syntaxe non reconnue » d'un
   * simple « incorrect ». */
  diagnostiquer: (texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "derivee" (`6gen20`, 2e écran, les 3 familles — TOUJOURS traversé) — un
 * seul champ texte libre pour f'(x), vérifié par équivalence NUMÉRIQUE
 * (`moteur6e/equivalenceExponentielle.ts`). `App6gen20.tsx` doit rendre ce composant avec une `key`
 * qui change entre 2 exercices, sinon le champ garderait la saisie de l'exercice précédent. */
export function EtapeChampGraphiqueDeriveeLogarithme({
  consigneEcran,
  fonctionLatex,
  placeholder,
  aideNiveau1,
  aideNiveau2,
  tentativesUtilisees,
  tentativesMax,
  niveauAide,
  niveauAideMax,
  onActiverAide,
  onValider,
  diagnostiquer,
  validation,
}: Props) {
  const [texte, setTexte] = useState("");
  /** Dernière saisie SOUMISE — le champ n'est rouge que tant qu'il la contient encore. */
  const [texteSoumis, setTexteSoumis] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const rouge = (montrerErreurs || validation?.revele === true) && texteSoumis !== null && texte === texteSoumis;

  const saisie = useTentativeLisible();
  function valider() {
    if (texte.trim() === "") return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const messageIllisibleSoumis = diagnostiquer?.(texte) === "parse_error" ? messageIllisibleSelonPlaceholder(placeholder) : null;
    saisie.essayer(messageIllisibleSoumis, () => {});
    if (messageIllisibleSoumis) return;
    setTexteSoumis(texte);
    onValider(texte);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={fonctionLatex} block />
          </div>
        }
      />
      <p className="prompt-text">{consigneEcran}</p>
      <ApercuExpressionLatex texte={texte} />
      <div className="field">
        <input type="text" className={`text-input ${rouge ? "is-erronee" : ""}`} value={texte} placeholder={placeholder} readOnly={!!validation} aria-label="f'(x)" onChange={(e) => setTexte(e.target.value)} />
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
        <button type="button" className="btn btn-primary" disabled={texte.trim() === ""} onClick={valider}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : montrerErreurs && texteSoumis !== null && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax, diagnostiquer(texteSoumis))}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
