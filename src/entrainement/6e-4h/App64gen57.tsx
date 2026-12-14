// Copie 6e (4h) de `6e-6h/App64gen57.tsx` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceProbabilitesEnsembles, genererExerciceProbabilitesEnsemblesLibre } from "./generateurs64/probabilitesEnsembles64";
import { vennEcranHtml } from "./generateurs64/probabilitesEnsembles64/ui/formatVennTrois";
import type { PhaseC } from "./generateurs64/probabilitesEnsembles64/ui/formatVennTrois";
import type { IdVarianteProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionProbabilitesEnsembles, soumettreReponseEcran, tentativesMaxPhase } from "./generateurs64/probabilitesEnsembles64/moteur/sessionProbabilitesEnsembles";
import { phasesPourExercice } from "./generateurs64/probabilitesEnsembles64/moteur/typesProbabilitesEnsembles";
import type { EtatSessionProbabilitesEnsembles, PhaseProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/moteur/typesProbabilitesEnsembles";
import { diagnostiquerEcran } from "./generateurs64/probabilitesEnsembles64/moteur/verificationProbabilitesEnsembles";
import { Katex } from "../6e-6h/components/Katex";
import { EtapeChampsProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/composants/EtapeChampsProbabilitesEnsembles";
import { EtapeChoixProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/composants/EtapeChoixProbabilitesEnsembles";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { LIBELLE_PHASE, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2, blocDonnees, champsEcran, choixEcran, consigneEcran, consigneGenerale, estEcranChoix, formatReponseAttenduePhaseLatex, libelleChoixCorrect, tableauEcran } from "./generateurs64/probabilitesEnsembles64/ui/formatProbabilitesEnsembles";
import { calculerRecapitulatifProbabilitesEnsembles, calculerSegmentsProgressionProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/ui/recapitulatifProbabilitesEnsembles";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeProbabilitesEnsembles, lettreEcranProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/corrigeDetaille";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilProbabilitesEnsembles } from "./generateurs64/probabilitesEnsembles64/profils/profilsEvaluationProbabilitesEnsembles";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen57", profilProbabilitesEnsembles);

/**
 * `6gen30` — Probabilités et ensembles (chapitre 8, "Probabilités", PREMIER générateur de ce
 * chapitre). Même patron que `App6gen23.tsx` (6gen23) : aucun bloc JSX par famille/écran, un seul
 * dispatch piloté par `ui6e/formatProbabilitesEnsembles.ts` (`champsEcran`/`choixEcran`, selon
 * `estEcranChoix`) et `moteur6e/verificationProbabilitesEnsembles.ts` (`diagnostiquerEcran`).
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionProbabilitesEnsembles {
  // Tirage libre de l'appli : famille C (Venn à trois ensembles) une fois sur quatre.
  return demarrerSessionProbabilitesEnsembles(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceProbabilitesEnsemblesLibre));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/probabilitesEnsembles/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionProbabilitesEnsembles {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionProbabilitesEnsembles(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceProbabilitesEnsembles, (id) => construireAvecVarianteId(id as IdVarianteProbabilitesEnsembles)));
}

/** Réponse attendue d'un écran : libellé du choix correct (texte, écran à choix) puis valeurs ou
 * justification en KaTeX. */
function ReponseAttendue({ exercice, phase }: { exercice: EtatSessionProbabilitesEnsembles["exerciceCourant"]; phase: PhaseProbabilitesEnsembles }) {
  const libelle = libelleChoixCorrect(exercice, phase);
  return (
    <span className="equation-box-termes">
      {libelle && <strong>{libelle}</strong>}
      {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
        <Katex key={i} expression={frag} />
      ))}
    </span>
  );
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionProbabilitesEnsembles;
  revele: boolean;
}

export function App64gen57() {
  const [etat, setEtat] = useState<EtatSessionProbabilitesEnsembles>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Compteur de tirages : entre dans la `key` des écrans pour vider les champs à chaque nouvel
   * exercice, y compris quand « Générer » relance la MÊME variante (même phase initiale). */
  const [generation, setGeneration] = useState(0);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionProbabilitesEnsembles`, jamais dans le moteur : la saisie de
   * l'élève n'a aucune autre utilité une fois l'étape close. Remis à vide à chaque nouvel exercice,
   * comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Puce "aide" (jaune) : le moteur ne garde `niveauAide` que pour l'écran COURANT (remis à 0 au
   * changement de phase) — on la persiste donc nous-mêmes ici, phase par phase, au même point que
   * `historique`. */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<PhaseProbabilitesEnsembles, boolean>>>({});

  /** `votreReponse` : UNIQUEMENT formaté/poussé dans l'historique quand l'étape se clôt RÉELLEMENT
   * (même garde que la transition d'écran elle-même) — jamais à chaque tentative ratée. */
  function terminerEtape(nouvelEtat: EtatSessionProbabilitesEnsembles, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const phaseFermee = etat.phase;
      const revele = nouvelEtat.derniereTransitionRevelee;
      setAideParPhase((prev) => ({ ...prev, [phaseFermee]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[phaseFermee],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? <ReponseAttendue exercice={exercice} phase={phaseFermee} /> : undefined,
          },
        ]);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setGeneration((g) => g + 1);
      setHistorique([]);
      setAideParPhase({});
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setGeneration((g) => g + 1);
    setHistorique([]);
    setAideParPhase({});
    setEtat(demarrerSessionProbabilitesEnsembles(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteProbabilitesEnsembles), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1, même garde que
  // `SelecteurVarianteDev`) : expose l'exercice tiré tel quel sur `window` — permet à la
  // vérification Playwright (build de production) de reconstruire la réponse EXACTE attendue à
  // chaque écran depuis les vrais paramètres tirés, plutôt que de re-parser le LaTeX affiché.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug6gen30?: unknown }).__debug6gen30 = { exercice, phase };
  }

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxPhase(etat),
    niveauAide: etat.niveauAide,
    niveauAideMax: NIVEAU_AIDE_MAX,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
  };

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeProbabilitesEnsembles(exercice), lettreEcranProbabilitesEnsembles(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <ReponseAttendue exercice={exercice} phase={phase} />,
        // Corrigé détaillé « comme au tableau » de l'écran (même source que le papier), affiché par
        // `ValidationEcran` quand les tentatives sont épuisées.
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  const propsCommun = {
    consigneGenerale: consigneGenerale(exercice),
    blocDonnees: blocDonnees(exercice),
    consigneEcran: consigneEcran(exercice, phase),
    aideNiveau1: formatAideNiveau1(exercice, phase),
    aideNiveau2: formatAideNiveau2(exercice, phase),
    ...aideCommun,
    validation,
  };

  /** Surcharge locale de `calculerSegmentsProgressionProbabilitesEnsembles` : "correcte" devient
   * "aide" quand `aideParPhase` montre que l'écran a été fermé avec de l'aide active. */
  const segmentsBase = calculerSegmentsProgressionProbabilitesEnsembles(etat);
  const segments: EtatPuceProgression[] = phasesPourExercice(exercice).map((p, i) =>
    segmentsBase[i] === "correcte" && aideParPhase[p] ? "aide" : segmentsBase[i],
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Probabilités et ensembles</h1>
        <p className="app-subtitle">Probabilité</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifProbabilitesEnsembles(etat)} />
        {estEcranChoix(phase) ? (
          <EtapeChoixProbabilitesEnsembles
            key={`${generation}-${phase}`}
            {...propsCommun}
            options={choixEcran(exercice, phase)}
            diagnostiquer={(choixId) => diagnostiquerEcran(exercice, phase, [choixId])}
            onValider={(choixId) =>
              terminerEtape(soumettreReponseEcran(etat, [choixId]), choixEcran(exercice, phase).find((o) => o.id === choixId)?.label ?? choixId)
            }
          />
        ) : (
          <EtapeChampsProbabilitesEnsembles
            key={`${generation}-${phase}`}
            {...propsCommun}
            champs={champsEcran(exercice, phase)}
            tableau={tableauEcran(exercice, phase)}
            figureHtml={exercice.famille === "C" ? vennEcranHtml(exercice, phase as PhaseC) : null}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) =>
              terminerEtape(soumettreReponseEcran(etat, valeurs), champsEcran(exercice, phase).map((c, i) => `${c.label} : ${valeurs[i]}`).join(" ; "))
            }
          />
        )}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
