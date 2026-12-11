import { useState } from "react";
import type { ExerciceTableauFrequences } from "../core/tableauFrequences.types";
import type { ReponseFrequences } from "../moteur/verificationTableauFrequences";
import { evaluerFrequences } from "../moteur/verificationTableauFrequences";
import { NIVEAU_AIDE_MAX_FREQUENCES } from "../moteur/sessionTableauFrequences";
import { CONSIGNE_FREQUENCES, LABEL_EFFECTIF_NI, LABEL_FREQUENCE_FI, LABEL_VALEUR_XI, PLACEHOLDER_FREQUENCE, texteAideFrequencesNiveau1, texteAideFrequencesNiveau2 } from "../ui/formatTableauFrequences";
import { SegmentsInline } from "./SegmentsInline";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { nombreFrTypo } from "../ui/nombreFr";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceTableauFrequences;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseFrequences) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran 2 — "Fréquences (%)" : les valeurs et effectifs CORRECTS de l'écran 1 sont affichés
 * (jamais la saisie de l'élève, même si elle était fausse) — un nombre fixe de lignes, un champ
 * libre par ligne pour la fréquence.
 *
 * **Règle d'allègement des en-têtes** (`promptcorrectionsgenerateur30lot2.md`, point 2) : "Valeur"
 * et "Effectif" sont déjà apparus en entier sur l'écran 1 — cet écran-ci n'affiche donc plus que
 * leur symbole seul (`$x_i$`, `$n_i$`, sans le mot devant) ; "Fréquence $f_i$ (%)" est en revanche
 * sa toute première apparition dans la séquence de l'exercice, donc toujours affiché en entier.
 *
 * Aide 1 : rappel de la formule générique, `n` substitué (déjà connu — la taille de la liste) mais
 * aucun effectif. Aide 2 : formule substituée et calculée pour la première valeur uniquement, à
 * titre d'exemple — les autres restent à calculer.
 */
export function EtapeFrequencesTableauFrequences({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => new Array(exercice.lignes.length).fill("") as string[]);

  function modifier(index: number, valeur: string) {
    setValeurs(valeurs.map((v, i) => (i === index ? valeur : v)));
  }

  const complet = valeurs.every((v) => v.trim() !== "");
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null =>
    evaluerFrequences(exercice, valeurs).some((s) => s === "parse_error") ? messageIllisible("Fréquence non reconnue : écris un nombre, sans le signe %", PLACEHOLDER_FREQUENCE) : null;
  const apresEchec = tentativesUtilisees > 0;
  const evaluation = apresEchec ? evaluerFrequences(exercice, valeurs) : null;

  return (
    <div>
      <p className="prompt-text">{CONSIGNE_FREQUENCES}</p>

      <div className="tf-table-scroll">
        <table className="tf-table">
          <thead>
            <tr>
              <th>
                <Katex expression={LABEL_VALEUR_XI} />
              </th>
              <th>
                <Katex expression={LABEL_EFFECTIF_NI} />
              </th>
              <th>
                Fréquence <Katex expression={LABEL_FREQUENCE_FI} /> (%)
              </th>
            </tr>
          </thead>
          <tbody>
            {exercice.lignes.map((ligne, index) => {
              const erronee = evaluation !== null && evaluation[index] !== "correct";
              return (
                <tr key={ligne.valeur}>
                  <td>{nombreFrTypo(ligne.valeur)}</td>
                  <td>{ligne.effectif}</td>
                  <td>
                    <input
                      className={`text-input${erronee ? " is-erronee" : ""}`}
                      placeholder={PLACEHOLDER_FREQUENCE}
                      value={valeurs[index]}
                      onChange={(e) => modifier(index, normaliserSigneMoins(e.target.value))}
                      aria-label={`Fréquence de la valeur ${nombreFrTypo(ligne.valeur)}`}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p><TexteInsistance texte={texteAideFrequencesNiveau1(exercice)} /></p>
          {niveauAide >= 2 && <p><SegmentsInline segments={texteAideFrequencesNiveau2(exercice)} /></p>}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={NIVEAU_AIDE_MAX_FREQUENCES} onActiverAide={onActiverAide} />

        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider(valeurs))}>
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : tentativesUtilisees > 0 && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
