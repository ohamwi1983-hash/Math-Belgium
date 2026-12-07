// Copie 5e (6h) de `5e-4h/components5e/EtapeTableauEtudeLocale.tsx` (56gen87 ← 5gen29, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceEtudeLocale } from "../../../../5e-4h/core5e/etudeLocale.types";
import type { ReponseTableauEtudeLocale } from "../../../../5e-4h/moteur5e/verificationEtudeLocale";
import { tableauFPrimeAttendu, tableauFSecondeAttendu } from "../../../../5e-4h/moteur5e/verificationEtudeLocale";
import { consigneGeneraleEtudeLocale, consigneEcranEtudeLocale, formatEnteteColonnesTableau, formatTermesDonneesLatex, legendeTableauEtudeLocale, questionFinaleEtudeLocale, texteAideNiveau1EtudeLocale, texteAideNiveau2EtudeLocale } from "../../../../5e-4h/ui5e/formatEtudeLocale";
import { Katex } from "../../../../5e-4h/components/Katex";
import { QuestionFinale } from "../../../../5e-4h/components/QuestionFinale";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { TableauEtudeLocaleBuilder } from "../../../../5e-4h/components5e/TableauEtudeLocaleBuilder";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";

interface Props {
  exercice: ExerciceEtudeLocale;
  phase: "tableauFPrime" | "tableauFSeconde";
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseTableauEtudeLocale) => void;
  validation?: ValidationEtapeProps | null;
}

/** Écrans "tableauFPrime"/"tableauFSeconde" — tableau de signes étendu (`TableauEtudeLocaleBuilder`),
 * racines/exclusions déjà pré-placées en en-tête (résolues à l'écran précédent). Calculatrice
 * ABSENTE (question purement structurelle/qualitative). */
export function EtapeTableauEtudeLocale({ exercice, phase, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation }: Props) {
  const mode = phase === "tableauFPrime" ? "fprime" : "fseconde";
  const attendu = mode === "fprime" ? tableauFPrimeAttendu(exercice) : tableauFSecondeAttendu(exercice);
  const enteteColonnes = formatEnteteColonnesTableau(exercice, attendu.colonnes, mode);

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={consigneGeneraleEtudeLocale(exercice)}
        blocDonnees={
          <div className="equation-box equation-box-donnees">
            {formatTermesDonneesLatex(exercice).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        }
      />
      <QuestionFinale question={questionFinaleEtudeLocale(exercice)} />
      <p className="prompt-text">{consigneEcranEtudeLocale(phase)}</p>
      {niveauAide >= 1 && (
        <div className="aide-5e">
          {(() => {
            const aide1 = texteAideNiveau1EtudeLocale(phase, exercice);
            return (
              <>
                <p><TexteInsistance texte={aide1.texte} /></p>
                {aide1.latex && <Katex expression={aide1.latex} block />}
              </>
            );
          })()}
          {niveauAide >= 2 &&
            (() => {
              const aide2 = texteAideNiveau2EtudeLocale(phase, exercice);
              return (
                <>
                  <p><TexteInsistance texte={aide2.texte} /></p>
                  {aide2.latex && <Katex expression={aide2.latex} block />}
                </>
              );
            })()}
        </div>
      )}
      <p style={{ fontSize: "0.85em", color: "var(--color-text-muted)", margin: "0.25rem 0 0.5rem" }}>{legendeTableauEtudeLocale(mode)}</p>
      <TableauEtudeLocaleBuilder
        colonnes={attendu.colonnes}
        enteteColonnes={enteteColonnes}
        mode={mode}
        attendu={attendu}
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        onValider={onValider}
        contenuAvantValider={<BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />}
        validation={validation}
      />
    </div>
  );
}
