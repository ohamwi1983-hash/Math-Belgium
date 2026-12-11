import { useState } from "react";
import { Katex } from "../components/Katex";
import { RenduFragments } from "../components/RenduFragments";
import { formatMessageErreur } from "../ui/messageErreur";
import type { StatutVerification } from "../moteur/statutVerification";
import type { FragmentConsigne } from "../ui6e/formatLogarithmesProblemes";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../components/saisieIllisible";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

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
  onValider: (texte: string) => void;
  /** Statut à 3 valeurs de la DERNIÈRE tentative (optionnel) — permet de distinguer un message
   * "syntaxe non reconnue" d'un simple "incorrect" (convention CLAUDE.md). */
  diagnostiquer?: (texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à un seul champ texte libre pour `6gen22` — réutilisé par la quasi-totalité des
 * écrans du générateur. Structure d'écran imposée par CLAUDE.md : consigne générale → bloc données
 * → bloc "état actuel" → bloc de travail, toujours cet ordre. Copié-adapté de
 * `EtapeChampExpoProblemes.tsx` (6gen12) — duplication délibérée, convention de ce chantier (chaque
 * générateur garde ses propres composants d'écran génériques).
 */
export function EtapeChampLogProblemes({ consigneGenerale, blocDonnees, consigneEcran, placeholder, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [texte, setTexte] = useState("");
  /** Dernière saisie soumise — le champ n'est rouge que tant qu'il contient encore cette saisie
   * refusée (jamais pendant la frappe d'une nouvelle réponse), et le message d'erreur décrit
   * TOUJOURS cette saisie-là. */
  const [soumis, setSoumis] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs && diagnostiquer && soumis !== null ? diagnostiquer(soumis) : null;
  const champRefuse = montrerErreurs && !validation && soumis === texte;

  const saisie = useTentativeLisible();
  function valider() {
    if (texte.trim() === "") return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const messageIllisibleSoumis = diagnostiquer?.(texte) === "parse_error" ? messageIllisibleSelonPlaceholder(placeholder) : null;
    saisie.essayer(messageIllisibleSoumis, () => {});
    if (messageIllisibleSoumis) return;
    setSoumis(texte);
    onValider(texte);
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
      <div className="field">
        <input type="text" className={`text-input ${champRefuse ? "is-erronee" : ""}`} value={texte} placeholder={placeholder} onChange={(e) => setTexte(e.target.value)} />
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
