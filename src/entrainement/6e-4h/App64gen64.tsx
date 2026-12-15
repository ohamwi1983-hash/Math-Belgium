// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen33.tsx` (64gen64, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceProbabilitesProblemes } from "./generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes";
import type { IdVarianteProbabilitesProblemes } from "./generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionProbabilitesProblemes, soumettreReponseEcran, tentativesMaxCourant } from "./generateurs64/problemesProbabilite/moteur6e/sessionProbabilitesProblemes";
import { phasesPourExercice } from "./generateurs64/problemesProbabilite/moteur6e/typesProbabilitesProblemes";
import type { EtatSessionProbabilitesProblemes, PhaseProbabilitesProblemes } from "./generateurs64/problemesProbabilite/moteur6e/typesProbabilitesProblemes";
import { diagnostiquerEcran, typeEcran } from "./generateurs64/problemesProbabilite/moteur6e/verificationProbabilitesProblemes";
import { Katex } from "../6e-6h/components/Katex";
import { EtapeChampsProbabilitesProblemes } from "./generateurs64/problemesProbabilite/components6e/EtapeChampsProbabilitesProblemes";
import { EtapeChoixProbabilitesProblemes } from "./generateurs64/problemesProbabilite/components6e/EtapeChoixProbabilitesProblemes";
import { EtapeListeConfigurationsProbabilitesProblemes } from "./generateurs64/problemesProbabilite/components6e/EtapeListeConfigurationsProbabilitesProblemes";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { LIBELLE_PHASE, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2, blocDonnees, champsEcran, choixEcran, consigneEcran, consigneGenerale, formatReponseAttenduePhaseLatex, placeholderListe } from "./generateurs64/problemesProbabilite/ui6e/formatProbabilitesProblemes";
import { calculerRecapitulatifProbabilitesProblemes, calculerSegmentsProgressionProbabilitesProblemes } from "./generateurs64/problemesProbabilite/ui6e/recapitulatifProbabilitesProblemes";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeProbabilitesProblemes, lettreEcranProbabilitesProblemes } from "./generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes/corrigeDetaille";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilProbabilitesProblemes } from "./generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes/profilEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen64", profilProbabilitesProblemes);

/**
 * `6gen33` — Probabilités : problèmes (chapitre 6 de 6e, « Les probabilités », générateur de clôture
 * du chapitre, après `6gen30`/`6gen31`/`6gen32`). Même patron que `App6gen30.tsx`, avec 3 types
 * d'écran (`typeEcran` de `moteur6e/verificationProbabilitesProblemes.ts` : "champs"/"liste"/
 * "choix") — un seul dispatch piloté par `ui6e/formatProbabilitesProblemes.ts`.
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionProbabilitesProblemes {
  return demarrerSessionProbabilitesProblemes(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceProbabilitesProblemes));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/probabilitesProblemes/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionProbabilitesProblemes {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionProbabilitesProblemes(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceProbabilitesProblemes, (id) => construireAvecVarianteId(id as IdVarianteProbabilitesProblemes)),
  );
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionProbabilitesProblemes;
  revele: boolean;
}

export function App64gen64() {
  const [etat, setEtat] = useState<EtatSessionProbabilitesProblemes>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionProbabilitesProblemes`, jamais dans le moteur : la saisie de
   * l'élève n'a aucune autre utilité une fois l'étape close. Remis à vide à chaque nouvel exercice,
   * comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Puce "aide" (jaune) : le moteur ne garde `niveauAide` que pour l'écran COURANT (remis à 0 au
   * changement de phase) — on la persiste donc nous-mêmes ici, phase par phase, au même point que
   * `historique`. */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<PhaseProbabilitesProblemes, boolean>>>({});
  /** Compteur d'exercices : entre dans la `key` des écrans, pour que les champs repartent vides
   * après « Générer » ou « Nouvel exercice », même si le nouvel exercice démarre sur la même phase. */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** `votreReponse` : UNIQUEMENT formaté/poussé dans l'historique quand l'étape se clôt RÉELLEMENT
   * (même garde que la transition d'écran elle-même) — jamais à chaque tentative ratée. */
  function terminerEtape(nouvelEtat: EtatSessionProbabilitesProblemes, votreReponse?: ReactNode) {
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
            reponseAttendue: revele ? (
              <span className="equation-box-termes">
                {formatReponseAttenduePhaseLatex(exercice, phaseFermee).map((frag, i) => (
                  <Katex key={i} expression={frag} />
                ))}
              </span>
            ) : undefined,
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
      setHistorique([]);
      setAideParPhase({});
      setNumeroExercice((n) => n + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionProbabilitesProblemes(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteProbabilitesProblemes), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1, même garde que
  // `SelecteurVarianteDev`) : expose l'exercice tiré tel quel sur `window` — permet à la
  // vérification Playwright (build de production) de reconstruire la réponse EXACTE attendue à
  // chaque écran depuis les vrais paramètres tirés, plutôt que de re-parser le LaTeX affiché.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen64?: unknown }).__debug64gen64 = { exercice, phase };
  }

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxCourant(etat),
    niveauAide: etat.niveauAide,
    niveauAideMax: NIVEAU_AIDE_MAX,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
  };

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeProbabilitesProblemes(exercice), lettreEcranProbabilitesProblemes(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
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

  const type = typeEcran(exercice, phase);

  /** Surcharge locale de `calculerSegmentsProgressionProbabilitesProblemes` : "correcte" devient
   * "aide" quand `aideParPhase` montre que l'écran a été fermé avec de l'aide active. */
  const segmentsBase = calculerSegmentsProgressionProbabilitesProblemes(etat);
  const segments: EtatPuceProgression[] = phasesPourExercice(exercice).map((p, i) =>
    segmentsBase[i] === "correcte" && aideParPhase[p] ? "aide" : segmentsBase[i],
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Probabilité : problèmes</h1>
        <p className="app-subtitle">Probabilité</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifProbabilitesProblemes(etat)} />
        {type === "champs" && (
          <EtapeChampsProbabilitesProblemes
            key={`${numeroExercice}-${phase}`}
            {...propsCommun}
            champs={champsEcran(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) =>
              terminerEtape(soumettreReponseEcran(etat, valeurs), champsEcran(exercice, phase).map((c, i) => `${c.label} : ${valeurs[i]}`).join(" ; "))
            }
          />
        )}

        {type === "liste" && (
          <EtapeListeConfigurationsProbabilitesProblemes
            key={`${numeroExercice}-${phase}`}
            {...propsCommun}
            placeholder={placeholderListe(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(", "))}
          />
        )}

        {type === "choix" && (
          <EtapeChoixProbabilitesProblemes
            key={`${numeroExercice}-${phase}`}
            {...propsCommun}
            options={choixEcran()}
            diagnostiquer={(choixId) => diagnostiquerEcran(exercice, phase, [choixId])}
            onValider={(choixId) => terminerEtape(soumettreReponseEcran(etat, [choixId]), choixEcran().find((o) => o.id === choixId)?.label ?? choixId)}
          />
        )}

      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
