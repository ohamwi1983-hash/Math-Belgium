// Copie 6e (4h) de `6e-6h/components6e/EtapeDeuxChampsDomaineDeriveeLog.tsx` (64gen8 ← 6gen16, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { StatutVerification } from "../../../../6e-6h/moteur/statutVerification";
import { formatMessageErreur } from "../../../../6e-6h/ui/messageErreur";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import type { AideAvecLatex, FragmentConsigne } from "../ui/formatDomaineDeriveeLogarithme";
import type { ReponseDeuxChamps } from "../moteur/verificationDomaineDeriveeLogarithme";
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
  etatActuel: string[] | null;
  consigneEcran: FragmentConsigne[];
  labelA: string;
  labelB: string;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseDeuxChamps) => void;
  diagnostiquer: (reponse: ReponseDeuxChamps) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE à 2 champs texte libre (`6gen16`) — réutilisé par les écrans "cFacteurs"
 * (u'(x)/v'(x)) et "dND" (N'(x)/D'(x)), un seul bouton "Valider" commun aux 2 champs (même patron
 * que `EtapeDeuxChampsDomaineDerivee.tsx`, `6gen7`). `App6gen16.tsx` doit le rendre avec
 * `key={phase}`.
 */
export function EtapeDeuxChampsDomaineDeriveeLog({
  consigneGenerale,
  blocDonnees,
  etatActuel,
  consigneEcran,
  labelA,
  labelB,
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
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  /** Paire SOUMISE — même principe que `EtapeChampDomaineDeriveeLog` (audit 6e ch. 3, point 4). */
  const [soumis, setSoumis] = useState<{ a: string; b: string } | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const dernierStatut = montrerErreurs && soumis !== null ? diagnostiquer(soumis) : null;
  const rougeA = montrerErreurs && soumis !== null && a === soumis.a;
  const rougeB = montrerErreurs && soumis !== null && b === soumis.b;

  const saisie = useTentativeLisible();
  function valider() {
    if (a.trim() === "" || b.trim() === "") return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const messageIllisibleSoumis = diagnostiquer({ a, b }) === "parse_error" ? messageIllisibleChamps([]) : null;
    saisie.essayer(messageIllisibleSoumis, () => {});
    if (messageIllisibleSoumis) return;
    setSoumis({ a, b });
    onValider({ a, b });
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
      <ApercuExpressionLatex texte={a} label={labelA} />
      <ApercuExpressionLatex texte={b} label={labelB} />
      <div className="field-row">
        <div className="field field-inline">
          <label className="field-label field-label-minuscule">{labelA}</label>
          <input type="text" className={`text-input ${rougeA ? "is-erronee" : ""}`} value={a} onChange={(e) => setA(e.target.value)} />
        </div>
        <div className="field field-inline">
          <label className="field-label field-label-minuscule">{labelB}</label>
          <input type="text" className={`text-input ${rougeB ? "is-erronee" : ""}`} value={b} onChange={(e) => setB(e.target.value)} />
        </div>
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
        <button type="button" className="btn btn-primary" disabled={a.trim() === "" || b.trim() === ""} onClick={valider}>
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
