// Copie 6e (4h) de `6e-6h/components6e/EtapeProprieteLogarithme.tsx` (64gen4 ← 6gen13, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { FragmentConsigne } from "../ui/formatProprietesLogarithme";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisibleSelonPlaceholder } from "../../../../components/saisieIllisible";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

interface Props {
  consigneGenerale: FragmentConsigne[];
  /** Expression logarithmique DEMANDÉE (KaTeX) — rattachée visuellement à la consigne générale
   * (même patron que `expressionLatex` de `EtapeChampCycloSimple.tsx`, 6gen2). */
  expressionLatex: string;
  /** `null` — jamais rendu — quand cet écran ne dépend d'aucun écran précédent (toute première
   * étape d'un exercice) — même convention que `EtapeChampHyperboliques.tsx`. */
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
  /** Statut à 3 valeurs de la DERNIÈRE tentative (optionnel) — distingue un message "syntaxe non
   * reconnue" d'un simple "incorrect" (convention CLAUDE.md). */
  diagnostiquer?: (texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le champ,
   * remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md, "validation/
   * invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à un seul champ texte libre pour `6gen13` — tous les écrans (une étape algébrique
 * par caractéristique, aucun calcul numérique, exercice PUREMENT SYMBOLIQUE) partagent strictement la
 * même structure. Ordre imposé par CLAUDE.md : consigne générale (+ expression logarithmique
 * demandée) → bloc de travail. Plus de bloc "données" séparé listant m/n/q/c : ces lettres sont
 * introduites DANS la phrase de `consigneGenerale` elle-même (voir
 * `ui6e/formatProprietesLogarithme.ts`), jamais répétées à part sans valeur à montrer.
 * `App6gen13.tsx` doit le rendre avec une `key` incluant le numéro d'exercice ET l'écran (remet le
 * champ à vide à chaque écran comme après « Générer »).
 */
export function EtapeProprieteLogarithme({
  consigneGenerale,
  expressionLatex,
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
  /** Dernier texte SOUMIS — seul lui est marqué en rouge après un refus ; dès que l'élève modifie
   * le champ, le rouge disparaît (jamais une saisie neuve marquée fausse avant validation). */
  const [texteSoumis, setTexteSoumis] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const champRefuse = montrerErreurs && texteSoumis !== null && texte === texteSoumis;
  const dernierStatut = montrerErreurs && diagnostiquer && texteSoumis !== null ? diagnostiquer(texteSoumis) : null;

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
            <Katex expression={expressionLatex} />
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
        <input
          type="text"
          className={`text-input ${champRefuse ? "is-erronee" : ""}`}
          value={texte}
          placeholder={placeholder}
          onChange={(e) => setTexte(e.target.value)}
          disabled={!!validation}
        />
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
