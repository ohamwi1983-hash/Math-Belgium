// Copie 5e (6h) de `5e-4h/components5e/EtapeDomaineEtudierFonction.tsx` (56gen92 ← 5gen31, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EnsembleReelGuide } from "../../../../5e-4h/core5e/domaineDefinition.types";
import type { ExerciceEtudierFonction } from "../../../../5e-4h/core5e/etudierFonction.types";
import { EnsembleReelGuideBuilder } from "../../../../5e-4h/components5e/EnsembleReelGuideBuilder";
import { QuestionFinale } from "../../../../5e-4h/components/QuestionFinale";
import { Katex } from "../../../../5e-4h/components/Katex";
import { CONSIGNE_GENERALE_ETUDIER_FONCTION, consigneEcranEtudierFonction, formatTermesDonneesLatex, questionFinaleEtudierFonction } from "../ui/formatEtudierFonction";
import { aidesEtudierFonction } from "../ui/retoursEtudierFonction";
import { domaineAttendu } from "../moteur/verificationEtudierFonction";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { AidesTrig } from "../../../../5e-4h/components5e/RetourSaisieTrig";

interface Props {
  exercice: ExerciceEtudierFonction;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: EnsembleReelGuide) => void;
  validation?: ValidationEtapeProps | null;
}

/** Écran "domaine" — uniquement présent si le domaine est restreint (voir
 * `moteur5e/typesEtudierFonction.ts`). Réutilise DIRECTEMENT `EnsembleReelGuideBuilder`, exactement
 * comme 5gen29 (`EtapeDomaineEtudeLocale.tsx`). Lot B : aides à deux niveaux (niveau 2 posé pour la
 * fonction), consigne qui ne dit plus que le dénominateur « ne s'annule jamais » (G7). */
export function EtapeDomaineEtudierFonction({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation }: Props) {
  const montrerErreurs = tentativesUtilisees > 0;

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE_ETUDIER_FONCTION}
        blocDonnees={
          <div className="equation-box equation-box-donnees">
            {formatTermesDonneesLatex(exercice).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </div>
        }
      />
      <QuestionFinale question={questionFinaleEtudierFonction()} />
      <p className="prompt-text">{consigneEcranEtudierFonction("domaine")}</p>
      <EnsembleReelGuideBuilder
        onValider={onValider}
        prefixApercu="\text{dom}\,f="
        contenuAvantValider={<BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />}
        attendu={domaineAttendu(exercice)}
        apresEchec={montrerErreurs}
        validation={validation}
      />
      <AidesTrig niveauAide={niveauAide} aides={aidesEtudierFonction(exercice, "domaine")} />
      {!validation && montrerErreurs && (
        <p className="alert-error" role="alert">
          Incorrect : une valeur exclue est une valeur qui annule un dénominateur — tentative {tentativesUtilisees}/{tentativesMax}, réessaie.
        </p>
      )}
    </div>
  );
}
