// Copie 5e (6h) de `5e-4h/components5e/ResultatPanelEtudierFonction.tsx` (56gen92 ← 5gen31, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EcranEtudierFonction, ResultatExerciceEtudierFonction } from "../moteur/typesEtudierFonction";
import { ordreEcransEtudierFonction } from "../moteur/typesEtudierFonction";
import { tableauFPrimeAttendu, tableauFSecondeAttendu } from "../moteur/verificationEtudierFonction";
import { LIBELLE_ECRAN_ETUDIER_FONCTION, formatEnteteColonnesTableauEtudierFonction, formatReponseAttenduePhaseLatex } from "../ui/formatEtudierFonction";
import { Katex } from "../../../../5e-4h/components/Katex";
import { LigneRecap, statutRecap } from "./LigneRecap";
import { TableauEtudeLocaleRecap } from "../../../../5e-4h/components5e/TableauEtudeLocaleRecap";

interface Props {
  resultat: ResultatExerciceEtudierFonction;
  aideParPhase: Partial<Record<string, { niveauAide: number; revele: boolean }>>;
  onContinuer: () => void;
  dernier: boolean;
}

/** Écran récapitulatif final — 1 ligne par écran RÉELLEMENT traversé, "recap" (étape 7) EXCLU
 * (jamais noté — voir `typesEtudierFonction.ts`). Même patron plat/coloré que
 * `ResultatPanelEtudeLocale.tsx` (5gen29) : tableaux étendus rendus en lecture seule
 * (`TableauEtudeLocaleRecap`), "graphique" affiché comme une ligne unique (déjà scoré PAR POINT par
 * `PlacementPointsGraphique`, aucun détail supplémentaire pertinent à re-décomposer ici). */
export function ResultatPanelEtudierFonction({ resultat, aideParPhase, onContinuer, dernier }: Props) {
  const exercice = resultat.exercice;

  function statutEcran(ecran: string) {
    const info = aideParPhase[ecran];
    return statutRecap(info?.revele ?? false, info?.niveauAide ?? null);
  }

  function contenu(ecran: EcranEtudierFonction) {
    if (ecran === "tableauFPrime" || ecran === "tableauFSeconde") {
      const mode = ecran === "tableauFPrime" ? "fprime" : "fseconde";
      const attendu = mode === "fprime" ? tableauFPrimeAttendu(exercice) : tableauFSecondeAttendu(exercice);
      const enteteColonnes = formatEnteteColonnesTableauEtudierFonction(exercice, attendu.colonnes, mode);
      return <TableauEtudeLocaleRecap colonnes={attendu.colonnes} enteteColonnes={enteteColonnes} mode={mode} attendu={attendu} />;
    }
    return (
      <span className="equation-box-termes">
        {formatReponseAttenduePhaseLatex(exercice, ecran).map((frag, i) => (
          <Katex key={i} expression={frag} block={frag.includes("\\lim_{")} />
        ))}
      </span>
    );
  }

  return (
    <div className="resultat-panel">
      <h2>Récapitulatif</h2>
      {ordreEcransEtudierFonction(exercice)
        .filter((ecran) => ecran !== "recap")
        .map((ecran) => {
          const score = resultat.scores[ecran];
          if (score === undefined) return null;
          return (
            <LigneRecap key={ecran} label={LIBELLE_ECRAN_ETUDIER_FONCTION[ecran]} statut={statutEcran(ecran)}>
              {contenu(ecran)}
            </LigneRecap>
          );
        })}
      <button type="button" className="btn btn-primary" onClick={onContinuer}>
        {dernier ? "Voir le résumé" : "Exercice suivant"}
      </button>
    </div>
  );
}
