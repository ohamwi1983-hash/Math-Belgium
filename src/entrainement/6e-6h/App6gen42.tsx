import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "./core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComplexesAvances } from "./generateurs6e/complexesAvances";
import type { IdVarianteComplexesAvances } from "./generateurs6e/complexesAvances";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionComplexesAvances, soumettreReponseEcran, tentativesMaxEcran } from "./moteur6e/sessionComplexesAvances";
import type { EtatSessionComplexesAvances } from "./moteur6e/typesComplexesAvances";
import { diagnostiquerEcran } from "./moteur6e/verificationComplexesAvances";
import { CalculatriceScientifique } from "./components6e/CalculatriceScientifique";
import { EtapeChampsComplexesAvances } from "./components6e/EtapeChampsComplexesAvances";
import { EtapeListeComplexesAvances } from "./components6e/EtapeListeComplexesAvances";
import { EtapeLocusComplexesAvances } from "./components6e/EtapeLocusComplexesAvances";
import { EtapeQcmComplexesAvances } from "./components6e/EtapeQcmComplexesAvances";
import { SelecteurVarianteDev } from "./components6e/SelecteurVarianteDev";
import { Katex } from "./components/Katex";
import {
  blocDonnees,
  champsEcran,
  consigneEcran,
  consigneGenerale,
  niveauAideMaxEcran,
  optionsEcran1A,
  optionsEcran2A,
  optionsEcran3A,
  optionsConclusionC,
  optionsStatutE,
  formatReponseAttenduePhaseLatex,
  type OptionQcm,
  LIBELLE_PHASE,
  NATURES_DISPONIBLES,
  aideNiveau1 as formatAideNiveau1,
  aideNiveau2 as formatAideNiveau2,
} from "./ui6e/formatComplexesAvances";
import { calculerRecapitulatifComplexesAvances, calculerSegmentsProgressionComplexesAvances } from "./ui6e/recapitulatifComplexesAvances";
import { RecapitulatifPanel } from "./components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeComplexesAvances } from "./generateurs6e/complexesAvances/corrigeDetaille";
import { phasesPourExercice as phasesComplexesAvances } from "./moteur6e/typesComplexesAvances";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilComplexesAvances } from "./generateurs6e/profilsEvaluationComplexes40-42";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("6gen42", profilComplexesAvances);

/**
 * `6gen42` — Nombres complexes : problèmes avancés (chapitre 7, "Nombres complexes", 9e et DERNIER
 * générateur de ce chapitre — générateur de CLÔTURE, mirroir 6gen29/6gen33 pour les chapitres 4/8).
 * Dispatcher générique piloté par `ui6e/formatComplexesAvances.ts`/
 * `moteur6e/verificationComplexesAvances.ts`, avec des composants dédiés pour les écrans qui ne sont
 * PAS de la saisie libre simple : QCM à une seule tentative (famille A, écrans 3 des familles C et
 * E), lieu structuré (famille B écran 2, sous-types simples), liste add-as-needed (bInterEcran3,
 * dRatioEcran1, dReellesEcran3, dModulesEcran2).
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionComplexesAvances {
  return demarrerSessionComplexesAvances(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceComplexesAvances));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/complexesAvances/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionComplexesAvances {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionComplexesAvances(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceComplexesAvances, (id) => construireAvecVarianteId(id as IdVarianteComplexesAvances)));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionComplexesAvances;
  revele: boolean;
}

export function App6gen42() {
  const [etat, setEtat] = useState<EtatSessionComplexesAvances>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionComplexesAvances` (voir `App6gen39.tsx`, même mécanisme). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [aideUtiliseeFermees, setAideUtiliseeFermees] = useState<boolean[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Compteur de génération dans la clé des écrans : deux exercices successifs qui commencent par
   * la même phase remontent bien un écran neuf (audit 6e ch. 5). */
  const [generation, setGeneration] = useState(0);

  function terminerEtape(nouvelEtat: EtatSessionComplexesAvances, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) {
        const revele = nouvelEtat.derniereTransitionRevelee;
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? (
              <span className="equation-box-termes">
                {formatReponseAttenduePhaseLatex(etat.exerciceCourant, etat.phase).map((frag, i) => (
                  <Katex key={i} expression={frag} />
                ))}
              </span>
            ) : undefined,
          },
        ]);
        setAideUtiliseeFermees((a) => [...a, etat.niveauAide > 0]);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereTransitionRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeFermees([]);
      setGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeFermees([]);
    setGeneration((g) => g + 1);
    setEtat(demarrerSessionComplexesAvances(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteComplexesAvances), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1) : expose l'exercice tiré tel
  // quel sur `window` — permet à la vérification Playwright (build de production) de reconstruire
  // la réponse EXACTE attendue à chaque écran depuis les vrais paramètres tirés, jamais en
  // re-parsant le LaTeX affiché (fragile). Jamais consommé par le code applicatif lui-même — mirroir
  // `App6gen40.tsx`.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug6gen42?: unknown }).__debug6gen42 = { exercice, phase };
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeComplexesAvances(exercice), lettreEtape(phasesComplexesAvances(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxEcran(etat),
    niveauAide: etat.niveauAide,
    niveauAideMax: Math.min(NIVEAU_AIDE_MAX, niveauAideMaxEcran(exercice, phase)),
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
    validation,
  };

  const estEcranQcmA = exercice.famille === "A" && (phase === "aEcran1" || phase === "aEcran2" || phase === "aEcran3");
  const estEcranQcmE = exercice.famille === "E" && phase === "eEcran3";
  const estEcranLocusB = exercice.famille === "B" && exercice.sousType !== "intersection" && phase === "bEcran2";
  const estEcranConclusionC = exercice.famille === "C" && phase === "cEcran3";
  const estEcranListeB = exercice.famille === "B" && exercice.sousType === "intersection" && phase === "bInterEcran3";
  const estEcranListeDRatio = exercice.famille === "D" && exercice.sousType === "ratio" && phase === "dRatioEcran1";
  const estEcranListeDReelles = exercice.famille === "D" && exercice.sousType === "reelles" && phase === "dReellesEcran3";
  const estEcranListeDModules = exercice.famille === "D" && exercice.sousType === "modules" && phase === "dModulesEcran2";
  const estEcranListe = estEcranListeB || estEcranListeDRatio || estEcranListeDReelles || estEcranListeDModules;
  const estEcranDedie = estEcranQcmA || estEcranQcmE || estEcranLocusB || estEcranConclusionC || estEcranListe;

  // Calculatrice flottante — SEUL écran du générateur avec un vrai calcul décimal/irrationnel : famille
  // E, statut "aucun" (`familleE.ts`) est le PREMIER endroit du chapitre 7 où le fallback décimal de
  // `calculerArgument` (6gen37) est réellement exercé (argument générique, pas un multiple rationnel de
  // π) — voir `docs/historique-6e.md`. Les statuts "paralleles"/"perpendiculaires" restent des angles
  // remarquables exacts (0/π/±π/2), aucun calcul décimal requis pour eux. Mode RAD (défaut du
  // composant) : contexte du chapitre = argument d'un nombre complexe, toujours en radians ici
  // (contrairement à `App6gen41.tsx`, seul écran DEGRÉS du chapitre).
  // Visible sur TOUS les écrans « argument » de la famille E (pas seulement « ni l'un ni l'autre ») :
  // sinon sa seule présence trahissait la conclusion de l'écran 3.
  const calculatriceVisible = exercice.famille === "E" && phase === "eEcran2";
  const cle = `${generation}-${phase}`;

  /** Réponse affichée dans l'historique : rendu KaTeX quand l'option en a un. */
  function reponseOption(options: OptionQcm[], id: string): ReactNode {
    const option = options.find((o) => o.id === id);
    if (!option) return id;
    return option.latex ? <Katex expression={option.latex} /> : option.label;
  }

  function nombreMaxListe(): number {
    if (estEcranListeDRatio && exercice.famille === "D" && exercice.sousType === "ratio") return exercice.n;
    return 2;
  }
  function placeholderListe(): string {
    // Exemples hors de l'espace des tirages (audit 6e ch. 5).
    if (estEcranListeDRatio) return "ex : 1/2+i/3";
    if (estEcranListeDReelles) return "ex : 7/2";
    if (estEcranListeDModules) return "ex : 2/7−i/7";
    return "ex : 1/2+3i";
  }

  const segmentsBase = calculerSegmentsProgressionComplexesAvances(etat);
  const segments = segmentsBase.map((s, i) => (s === "correcte" && aideUtiliseeFermees[i] ? ("aide" as const) : s));

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e — Entraînement</p>
        <h1 className="app-title">Nombres complexes : problèmes avancés</h1>
        <p className="app-subtitle">Chapitre 5 — Nombres complexes</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifComplexesAvances(etat)} />
        {estEcranQcmA && exercice.famille === "A" && (
          <EtapeQcmComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            options={phase === "aEcran1" ? optionsEcran1A(exercice.n) : phase === "aEcran2" ? optionsEcran2A(exercice.n) : optionsEcran3A(exercice)}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            melanger
            onValider={(id) => {
              const options = phase === "aEcran1" ? optionsEcran1A(exercice.n) : phase === "aEcran2" ? optionsEcran2A(exercice.n) : optionsEcran3A(exercice);
              terminerEtape(soumettreReponseEcran(etat, [id]), reponseOption(options, id));
            }}
          />
        )}

        {estEcranQcmE && (
          <EtapeQcmComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            options={optionsStatutE()}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            onValider={(id) => terminerEtape(soumettreReponseEcran(etat, [id]), reponseOption(optionsStatutE(), id))}
          />
        )}

        {estEcranLocusB && exercice.famille === "B" && "resultat" in exercice && (
          <EtapeLocusComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            demandePoleExclu={exercice.poleExclu !== null}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) => {
              const natureLabel = NATURES_DISPONIBLES.find((n) => n.id === valeurs[0])?.label ?? valeurs[0];
              terminerEtape(soumettreReponseEcran(etat, valeurs), [natureLabel, ...valeurs.slice(1)].join(" ; "));
            }}
          />
        )}

        {estEcranConclusionC && (
          <EtapeQcmComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            options={optionsConclusionC()}
            melanger
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            onValider={(id) => terminerEtape(soumettreReponseEcran(etat, [id]), reponseOption(optionsConclusionC(), id))}
          />
        )}

        {estEcranListe && (
          <EtapeListeComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            nombreMaxLignes={nombreMaxListe()}
            placeholder={placeholderListe()}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(" ; "))}
          />
        )}

        {!estEcranDedie && (
          <EtapeChampsComplexesAvances
            key={cle}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            champs={champsEcran(exercice, phase)}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) =>
              terminerEtape(
                soumettreReponseEcran(etat, valeurs),
                champsEcran(exercice, phase)
                  .map((c, i) => `${c.label} ${valeurs[i]}`)
                  .join(" ; "),
              )
            }
          />
        )}
        {calculatriceVisible && <CalculatriceScientifique />}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
