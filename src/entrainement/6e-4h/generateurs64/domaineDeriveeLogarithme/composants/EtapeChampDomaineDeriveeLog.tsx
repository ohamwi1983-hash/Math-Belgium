// Copie 6e (4h) de `6e-6h/components6e/EtapeChampDomaineDeriveeLog.tsx` (64gen8 ← 6gen16, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { AideAvecLatex, FragmentConsigne } from "../ui/formatDomaineDeriveeLogarithme";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../../../components/saisieIllisible";

interface Props {
  consigneGenerale: FragmentConsigne[];
  blocDonnees: string[];
  /** `null` — jamais rendu — quand cet écran ne dépend d'aucun écran précédent. */
  etatActuel: string[] | null;
  consigneEcran: FragmentConsigne[];
  placeholder: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Statut à 3 valeurs de la DERNIÈRE tentative — distingue "syntaxe non reconnue" d'un simple
   * "incorrect" (convention CLAUDE.md). */
  diagnostiquer: (texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à un seul champ texte libre pour `6gen16` — réutilisé par la quasi-totalité des
 * écrans du générateur (domaine EXCLU, voir `EtapeDomaineDomaineDeriveeLog`). Structure d'écran
 * imposée par CLAUDE.md : consigne générale → bloc données → bloc "état actuel" → bloc de travail.
 * `App6gen16.tsx` doit le rendre avec `key={phase}` (remet le champ à vide à chaque écran).
 */
export function EtapeChampDomaineDeriveeLog({
  consigneGenerale,
  blocDonnees,
  etatActuel,
  consigneEcran,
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
  /** Saisie SOUMISE — le message d'erreur décrit celle-ci (pas la frappe en cours), et le rouge ne
   * reste que tant qu'elle n'est pas modifiée (audit 6e ch. 3, point 4). */
  const [texteSoumis, setTexteSoumis] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs && texteSoumis !== null ? diagnostiquer(texteSoumis) : null;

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
        consigneGenerale={<RenduFragments fragments={consigneGenerale} />}
        blocDonnees={
          <div className="equation-box">
            {blocDonnees.map((frag, i) => (
              <Katex key={i} expression={frag} block />
            ))}
          </div>
        }
      />
      {etatActuel && (
        <div className="etat-actuel-box">
          {etatActuel.map((frag, i) => (
            <Katex key={i} expression={frag} block />
          ))}
        </div>
      )}
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      <ApercuExpressionLatex texte={texte} />
      <div className="field">
        <input type="text" className={`text-input ${montrerErreurs && texte === texteSoumis ? "is-erronee" : ""}`} value={texte} placeholder={placeholder} onChange={(e) => setTexte(e.target.value)} />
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
