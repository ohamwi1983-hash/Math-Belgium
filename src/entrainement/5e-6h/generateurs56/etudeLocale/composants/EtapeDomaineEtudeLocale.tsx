// Copie 5e (6h) de `5e-4h/components5e/EtapeDomaineEtudeLocale.tsx` (56gen87 ← 5gen29, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EnsembleReelGuide } from "../../../../5e-4h/core5e/domaineDefinition.types";
import type { ExerciceEtudeLocale } from "../../../../5e-4h/core5e/etudeLocale.types";
import { EnsembleReelGuideBuilder } from "../../../../5e-4h/components5e/EnsembleReelGuideBuilder";
import { QuestionFinale } from "../../../../5e-4h/components/QuestionFinale";
import { Katex } from "../../../../5e-4h/components/Katex";
import { consigneGeneraleEtudeLocale, consigneEcranEtudeLocale, formatTermesDonneesLatex, questionFinaleEtudeLocale, texteAideNiveau1EtudeLocale, texteAideNiveau2EtudeLocale } from "../../../../5e-4h/ui5e/formatEtudeLocale";
import { domaineAttendu } from "../../../../5e-4h/moteur5e/verificationEtudeLocale";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { TexteInsistance } from "../../../../components/TexteInsistance";

interface Props {
  exercice: ExerciceEtudeLocale;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: EnsembleReelGuide) => void;
  validation?: ValidationEtapeProps | null;
}

/** Écran "domaine" — toute fonction rationnelle, avec ou sans valeur interdite (audit 5e ch. 5). Réutilise
 * DIRECTEMENT `EnsembleReelGuideBuilder` (Couche B↔B partagée 5e/6e), jamais réimplémenté.
 * Calculatrice ABSENTE (question symbolique/structurelle). */
export function EtapeDomaineEtudeLocale({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation }: Props) {
  const montrerErreurs = tentativesUtilisees > 0;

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
      <p className="prompt-text">{consigneEcranEtudeLocale("domaine")}</p>
      <EnsembleReelGuideBuilder
        onValider={onValider}
        prefixApercu="dom f ="
        contenuAvantValider={<BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />}
        attendu={domaineAttendu(exercice)}
        apresEchec={montrerErreurs}
        validation={validation}
      />
      {niveauAide >= 1 && (
        <div className="aide-5e">
          {(() => {
            const aide1 = texteAideNiveau1EtudeLocale("domaine", exercice);
            return (
              <>
                <p><TexteInsistance texte={aide1.texte} /></p>
                {aide1.latex && <Katex expression={aide1.latex} block />}
              </>
            );
          })()}
          {niveauAide >= 2 &&
            (() => {
              const aide2 = texteAideNiveau2EtudeLocale("domaine", exercice);
              return (
                <>
                  <p><TexteInsistance texte={aide2.texte} /></p>
                  {aide2.latex && <Katex expression={aide2.latex} block />}
                </>
              );
            })()}
        </div>
      )}
      {!validation && montrerErreurs && (
        <p className="alert-error" role="alert">
          Incorrect — tentative {tentativesUtilisees}/{tentativesMax}, réessaie.
        </p>
      )}
    </div>
  );
}
