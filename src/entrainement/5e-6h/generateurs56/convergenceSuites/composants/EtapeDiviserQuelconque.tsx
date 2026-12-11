// Copie 5e (6h) de `5e-4h/components5e/EtapeDiviserQuelconque.tsx` (56gen6 ← 5gen16, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceConvergenceSuite } from "../../../../5e-4h/core5e/convergenceSuites.types";
import { consigneGenerale, consignePhase, formatTermesDonneesLatex, lignesAideNiveau1, lignesAideNiveau2 } from "../ui/formatConvergenceSuites";
import { LignesAideConvergence } from "./LignesAideConvergence";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { MessageIllisible, useTentativeLisible } from "../../../../4e/components/RetourSaisie";
import { messageIllisible } from "../../../../components/saisieIllisible";

interface Props {
  exercice: ExerciceConvergenceSuite;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Statut à 3 valeurs (A.1) calculé côté PRÉSENTATION uniquement — optionnel. */
  diagnostiquer?: (texte: string) => StatutVerification;
  /** Message ciblé d'une erreur de MÉTHODE (expression équivalente mais pas la division demandée :
   * pas une fraction, rien divisé, puissance trop élevée) — `null` sinon (décision J). */
  messageMethode?: (texte: string) => string | null;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "diviserQuelconque" (variante "quelconque" uniquement) — un seul champ texte libre où
 * l'élève réécrit un=P(n)/Q(n) après avoir divisé numérateur et dénominateur par la plus haute
 * puissance de n au dénominateur ; vérifié par équivalence algébrique EXACTE (pas de solveur
 * dédié — voir `moteur5e/verificationConvergenceSuites.ts`). */
export function EtapeDiviserQuelconque({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, messageMethode, validation }: Props) {
  const [texte, setTexte] = useState("");
  const [dernierStatut, setDernierStatut] = useState<StatutVerification | null>(null);
  const saisie = useTentativeLisible();
  const [dernierMessageMethode, setDernierMessageMethode] = useState<string | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  const apresEchec = tentativesUtilisees > 0;
  const texteErronee = apresEchec && !!diagnostiquer && diagnostiquer(texte) !== "correct";
  const aide2 = lignesAideNiveau2(exercice, "diviserQuelconque");

  function valider() {
    if (texte.trim() === "") return;
    // Saisie illisible : message propre au champ, rien n'est transmis au moteur (aucune tentative).
    const statutSoumis = diagnostiquer ? diagnostiquer(texte) : null;
    saisie.essayer(statutSoumis === "parse_error" ? messageIllisible("Expression non reconnue : écris l'expression avec n et les signes du clavier (vérifie les parenthèses)", "(12 + 15/n)/(11 − 13/n)") : null, () => setDernierStatut(statutSoumis));
    if (statutSoumis === "parse_error") return;
    setDernierMessageMethode(messageMethode ? messageMethode(texte) : null);
    onValider(texte);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={consigneGenerale(exercice)}
        blocDonnees={
          <div className="equation-box equation-box-termes">
            {formatTermesDonneesLatex(exercice).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        }
      />
      <p className="prompt-text">{consignePhase(exercice, "diviserQuelconque")}</p>
      <ApercuExpressionLatex texte={texte} label="uₙ =" />
      <div className="field field-inline">
        <label className="field-label field-label-minuscule">
          <Katex expression="u_n =" />
        </label>
        <input
          type="text"
          className={`text-input${texteErronee ? " is-erronee" : ""}`}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="ex : (12 + 15/n)/(11 − 13/n)"
        />
      </div>
      {niveauAide >= 1 && (
        <div className="aide-5e">
          <LignesAideConvergence lignes={lignesAideNiveau1(exercice, "diviserQuelconque")} />
          {niveauAide >= 2 && aide2.length > 0 && <LignesAideConvergence lignes={aide2} />}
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
            {dernierMessageMethode !== null
              ? `${dernierMessageMethode} (tentative ${tentativesUtilisees}/${tentativesMax})`
              : formatMessageErreur(tentativesUtilisees, tentativesMax, dernierStatut)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
