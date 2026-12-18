// Copie 6e (4h) de `6e-6h/App64gen58.tsx` (64gen58 ← 6gen75, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import type { ExerciceFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64/core/frequenceProbabilite.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64";
import type { IdVarianteFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionFrequenceProbabilite, soumettreReponseEcran, tentativesMaxCourant } from "./generateurs64/frequenceProbabilite64/moteur/sessionFrequenceProbabilite";
import type { EtatSessionFrequenceProbabilite, PhaseFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64/moteur/typesFrequenceProbabilite";
import { PHASES_FREQUENCE_PROBABILITE, estPhaseChoix } from "./generateurs64/frequenceProbabilite64/moteur/typesFrequenceProbabilite";
import { diagnostiquerEcran } from "./generateurs64/frequenceProbabilite64/moteur/verificationFrequenceProbabilite";
import { EtapeFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64/composants/EtapeFrequenceProbabilite";
import type { ModeSaisieFrequence } from "./generateurs64/frequenceProbabilite64/composants/EtapeFrequenceProbabilite";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { CalculatriceScientifique } from "../6e-6h/components6e/CalculatriceScientifique";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { RenduFragments } from "../6e-6h/components/RenduFragments";
import {
  LIBELLE_PHASE,
  aideNiveau1,
  aideNiveau2,
  champEcran,
  consigneEcran,
  consigneGenerale,
  libelleOption,
  optionsChoix,
  reponseAttendueFragments,
  tableauEffectifs,
  tableauRegle,
} from "./generateurs64/frequenceProbabilite64/ui/formatFrequenceProbabilite";
import { svgDiagrammeFrequences, svgGrilleSommes } from "./generateurs64/frequenceProbabilite64/ui/figuresFrequenceProbabilite";
import { calculerRecapitulatifFrequenceProbabilite, calculerSegmentsProgressionFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64/ui/recapitulatifFrequenceProbabilite";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeFrequenceProbabilite, lettreEcranFrequenceProbabilite } from "./generateurs64/frequenceProbabilite64/corrigeDetaille";

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionFrequenceProbabilite {
  return demarrerSessionFrequenceProbabilite(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceFrequenceProbabilite));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur papier
 * (`generateurs6e/frequenceProbabilite/exportEvaluation.ts`), effectifs simulés compris. */
function sessionInitiale(): EtatSessionFrequenceProbabilite {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionFrequenceProbabilite(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceFrequenceProbabilite, (id) => construireAvecVarianteId(id as IdVarianteFrequenceProbabilite)),
  );
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionFrequenceProbabilite;
  revele: boolean;
}

/** Figure sous les données : grille surlignée (B, après l'écran 1), diagramme fréquences/modèle
 * (écrans 3 et 4, pour comparer). Jamais avant la fin de l'écran concerné. */
function figureDonnees(exercice: ExerciceFrequenceProbabilite, phase: PhaseFrequenceProbabilite): string | null {
  if (phase === "ecran3" || phase === "ecran4") return svgDiagrammeFrequences(exercice);
  if (phase === "ecran2" && exercice.famille === "B") return svgGrilleSommes(exercice.evenement.sommes);
  return null;
}

function ReponseAttendue({ exercice, phase }: { exercice: ExerciceFrequenceProbabilite; phase: PhaseFrequenceProbabilite }) {
  return (
    <span className="equation-box-termes">
      <RenduFragments fragments={reponseAttendueFragments(exercice, phase)} />
    </span>
  );
}

export function App64gen58() {
  const [etat, setEtat] = useState<EtatSessionFrequenceProbabilite>(sessionInitiale);
  /** Compteur d'exercices affichés : entre dans la `key` des écrans pour vider la saisie à chaque
   * nouvel exercice, même quand la phase est la même (`nombreExercices: 1`). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseFrequenceProbabilite, boolean>>>({});

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  function terminerEtape(nouvelEtat: EtatSessionFrequenceProbabilite, votreReponse: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereTransitionRevelee;
      setHistorique((h) => [
        ...h,
        { corrigeDetaille: corrigeDetailleEcranCourant(), titre: LIBELLE_PHASE[etat.phase], votreReponse, correcte: !revele, reponseAttendue: revele ? <ReponseAttendue exercice={exercice} phase={etat.phase} /> : undefined },
      ]);
      if (etat.niveauAide > 0) setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: true }));
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function reinitialiserExercice(nouvelEtat: EtatSessionFrequenceProbabilite) {
    setEtat(nouvelEtat);
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEnAttente(null);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      reinitialiserExercice(nouvelleSession());
      return;
    }
    setEtat(enAttente.etatSuivant);
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    reinitialiserExercice(demarrerSessionFrequenceProbabilite(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id as IdVarianteFrequenceProbabilite), id)));
  }

  // Hook DEV-ONLY (même garde que `SelecteurVarianteDev`) : expose l'exercice tiré pour la
  // vérification Playwright.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug6gen75?: unknown }).__debug6gen75 = { exercice, phase };
  }

  const choix = estPhaseChoix(exercice, phase);
  const mode: ModeSaisieFrequence = choix
    ? { type: "choix", options: optionsChoix(exercice, phase) }
    : { type: "champ", champ: champEcran(exercice, phase), diagnostiquer: (valeurs) => diagnostiquerEcran(exercice, phase, valeurs) };

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeFrequenceProbabilite(exercice), lettreEcranFrequenceProbabilite(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <>
            <ReponseAttendue exercice={exercice} phase={phase} />
            {phase === "ecran1" && exercice.famille === "B" && <div style={{ textAlign: "center", margin: "8px 0" }} dangerouslySetInnerHTML={{ __html: svgGrilleSommes(exercice.evenement.sommes) }} />}
          </>
        ),
        // Corrigé détaillé « comme au tableau » de l'écran (même source que le papier), affiché par
        // `ValidationEcran` quand les tentatives sont épuisées.
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        ...(choix ? { messageRevele: "Ce n'était pas la bonne réponse (une seule tentative sur un choix fermé)." } : {}),
      }
    : null;

  const segments: EtatPuceProgression[] = calculerSegmentsProgressionFrequenceProbabilite(etat).map((segment, index) =>
    segment === "correcte" && aideUtiliseeParPhase[PHASES_FREQUENCE_PROBABILITE[index]] ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Fréquence et probabilité</h1>
        <p className="app-subtitle">Probabilité</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifFrequenceProbabilite(etat)} />
        <EtapeFrequenceProbabilite
          key={`${numeroExercice}-${phase}`}
          consigneGenerale={consigneGenerale(exercice)}
          tableaux={[tableauEffectifs(exercice), tableauRegle()]}
          figureDonnees={figureDonnees(exercice, phase)}
          consigneEcran={consigneEcran(exercice, phase)}
          mode={mode}
          aideNiveau1={aideNiveau1(exercice, phase)}
          aideNiveau2={aideNiveau2(exercice, phase)}
          tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
          tentativesMax={tentativesMaxCourant(etat)}
          niveauAide={etat.niveauAide}
          niveauAideMax={NIVEAU_AIDE_MAX}
          onActiverAide={() => setEtat(activerAideSuivante(etat))}
          validation={validation}
          onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), choix ? libelleOption(exercice, phase, valeurs[0]) : valeurs[0])}
        />
        {phase !== "ecran1" && <CalculatriceScientifique />}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />}
    </div>
  );
}
