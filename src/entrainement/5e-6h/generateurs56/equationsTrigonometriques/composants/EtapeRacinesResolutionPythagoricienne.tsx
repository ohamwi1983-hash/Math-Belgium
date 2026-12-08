// Copie 5e (6h) de `5e-4h/components5e/EtapeRacinesResolutionPythagoricienne.tsx` (56gen119 ← 5gen10, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExercicePythagoricienne } from "../../../../5e-4h/core5e/equationsTrigonometriques.types";
import { diagnostiquerUneRacine, type ReponseRacine, type ReponseRacinesPythagoricienne } from "../moteur/verificationEquationTrig5gen10";
import { consigneRacinesResolution, formatEnonceMixteLatex } from "../ui/formatEquationTrigonometrique";
import { Katex } from "../../../../5e-4h/components/Katex";
import { CONSIGNE_GENERALE_EQUATION_TRIG } from "../../../../5e-4h/ui5e/formatEquationTrig";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { aidesRacinesResolution, messageCibleRacine } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";

interface Props {
  exercice: ExercicePythagoricienne;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseRacinesPythagoricienne) => void;
  /** Statut à 3 valeurs, calculé côté PRÉSENTATION uniquement — voir `EtapeArgumentEquationTrig`. */
  diagnostiquer?: (reponse: ReponseRacinesPythagoricienne) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

function formatT(t: number): string {
  return Number.isInteger(t) ? String(t) : t.toString().replace(".", ",");
}

/** Même valeur, virgule protégée pour KaTeX (sinon espace parasite après la virgule). */
function formatTLatex(t: number): string {
  return formatT(t).replace(",", "{,}");
}

/** Écran 3 (famille "pythagoricienne") — pour CHAQUE racine, l'élève décide de la rejeter (|t|>1,
 * aucune solution réelle) ou de résoudre trig(x)=t (add-as-needed, `a=1,b=0` toujours — spec
 * explicite). Structure DOUBLÉE (une par racine), même principe que `EtapeArgumentProduit`. */
export function EtapeRacinesResolutionPythagoricienne({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [rejeter1, setRejeter1] = useState(false);
  const [lignes1, setLignes1] = useState<string[]>([""]);
  const [rejeter2, setRejeter2] = useState(false);
  const [lignes2, setLignes2] = useState<string[]>([""]);
  const saisie = useTentativeLisible<ReponseRacinesPythagoricienne>();
  const montrerErreurs = tentativesUtilisees > 0;

  const complet1 = rejeter1 || (lignes1.length > 0 && lignes1.every((l) => l.trim() !== ""));
  const complet2 = rejeter2 || (lignes2.length > 0 && lignes2.every((l) => l.trim() !== ""));
  const complet = complet1 && complet2;
  const reponseRacine1: ReponseRacine = rejeter1 ? { rejeter: true } : { rejeter: false, lignes: lignes1 };
  const reponseRacine2: ReponseRacine = rejeter2 ? { rejeter: true } : { rejeter: false, lignes: lignes2 };
  const racine1Erronee = (saisie.illisible || montrerErreurs) && !rejeter1 && diagnostiquerUneRacine(exercice.racine1, reponseRacine1) !== "correct";
  const racine2Erronee = (saisie.illisible || montrerErreurs) && !rejeter2 && diagnostiquerUneRacine(exercice.racine2, reponseRacine2) !== "correct";

  function valider() {
    if (!complet) return;
    const r1: ReponseRacine = rejeter1 ? { rejeter: true } : { rejeter: false, lignes: lignes1 };
    const r2: ReponseRacine = rejeter2 ? { rejeter: true } : { rejeter: false, lignes: lignes2 };
    const reponse: ReponseRacinesPythagoricienne = { racine1: r1, racine2: r2 };
    // Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée).
    saisie.tenter(reponse, estLisible(diagnostiquer?.(reponse)), onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_EQUATION_TRIG}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={formatEnonceMixteLatex(exercice)} block />
          </div>
        }
      />
      <p className="prompt-text">{consigneRacinesResolution(exercice)}</p>

      <p className="prompt-text prompt-text--question-multiple">
        Racine <Katex expression={`t_1 = ${formatTLatex(exercice.racine1.t)}`} /> : <Katex expression={`\\${exercice.fonctionCible}(x) = ${formatTLatex(exercice.racine1.t)}`} />
      </p>
      <button type="button" className={`btn ${rejeter1 ? "toggle-active" : ""}`} onClick={() => setRejeter1((v) => !v)}>
        Rejeter cette racine
      </button>
      {!rejeter1 && (
        <div className="contenu-conditionnel">
          {lignes1.map((ligne, i) => (
            <div key={i}>
              <ApercuExpressionLatex texte={ligne} />
              <div className="field-row">
                <input
                  type="text"
                  className={`text-input${racine1Erronee ? " is-erronee" : ""}`}
                  value={ligne}
                  onChange={(e) => setLignes1((arr) => arr.map((v, j) => (j === i ? e.target.value : v)))}
                  placeholder="ex : 2π/5 + 2kπ"
                />
                {lignes1.length > 1 && (
                  <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => setLignes1((arr) => arr.filter((_, j) => j !== i))}>
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
          <button type="button" className="btn" onClick={() => setLignes1((arr) => [...arr, ""])}>
            + Ajouter une série
          </button>
        </div>
      )}

      <p className="prompt-text prompt-text--question-multiple">
        Racine <Katex expression={`t_2 = ${formatTLatex(exercice.racine2.t)}`} /> : <Katex expression={`\\${exercice.fonctionCible}(x) = ${formatTLatex(exercice.racine2.t)}`} />
      </p>
      <button type="button" className={`btn ${rejeter2 ? "toggle-active" : ""}`} onClick={() => setRejeter2((v) => !v)}>
        Rejeter cette racine
      </button>
      {!rejeter2 && (
        <div className="contenu-conditionnel">
          {lignes2.map((ligne, i) => (
            <div key={i}>
              <ApercuExpressionLatex texte={ligne} />
              <div className="field-row">
                <input
                  type="text"
                  className={`text-input${racine2Erronee ? " is-erronee" : ""}`}
                  value={ligne}
                  onChange={(e) => setLignes2((arr) => arr.map((v, j) => (j === i ? e.target.value : v)))}
                  placeholder="ex : 2π/5 + 2kπ"
                />
                {lignes2.length > 1 && (
                  <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer" onClick={() => setLignes2((arr) => arr.filter((_, j) => j !== i))}>
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
          <button type="button" className="btn" onClick={() => setLignes2((arr) => [...arr, ""])}>
            + Ajouter une série
          </button>
        </div>
      )}

      <AidesTrig niveauAide={niveauAide} aides={aidesRacinesResolution(exercice.fonctionCible)} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        <RetourSaisieTrig
          illisible={saisie.illisible}
          champ="solutions"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          cible={montrerErreurs && saisie.soumise ? (messageCibleRacine(exercice.fonctionCible, exercice.racine1, saisie.soumise.racine1) ?? messageCibleRacine(exercice.fonctionCible, exercice.racine2, saisie.soumise.racine2)) : null}
        />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
