// Copie 6e (4h) de `6e-6h/App6gen15.tsx` (64gen6Log ← 6gen15, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceInequationLogarithmique } from "../6e-6h/core6e/inequationsLogarithmiques.types";
import type { PropsAncienne } from "../5e-6h/commun56/AppMixte56";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceInequationLogarithmique } from "./generateurs64/inequationsLogarithmiques";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  demarrerSessionInequationLogarithmique,
  soumettreReponseACE,
  soumettreReponseAResoudre,
  soumettreReponseBCE,
  soumettreReponseBResoudre,
  soumettreReponseCCE,
  soumettreReponseCCombiner,
  soumettreReponseCComparer,
  soumettreReponseDCE,
  soumettreReponseDConvertirX,
  soumettreReponseDReecrire,
  soumettreReponseDResoudreY,
  soumettreReponseEReconnaitre,
  soumettreReponseEResoudre,
  soumettreReponseFCE,
  soumettreReponseFConclure,
  soumettreReponseFSimplifier,
  tentativesMaxPhase,
} from "./generateurs64/inequationsLogarithmiques/moteur/sessionInequationsLogarithmiques";
import { diagnostiquerCCombiner, diagnostiquerDReecrire, diagnostiquerFConclureParCas, diagnostiquerFSimplifier } from "./generateurs64/inequationsLogarithmiques/moteur/verificationInequationsLogarithmiques";
import { phaseApres, phaseInitiale } from "./generateurs64/inequationsLogarithmiques/moteur/typesInequationsLogarithmiques";
import type { EtatSessionInequationLogarithmique, PhaseInequationLogarithmique } from "./generateurs64/inequationsLogarithmiques/moteur/typesInequationsLogarithmiques";
import { EtapeChampSimpleIneqLog } from "./generateurs64/inequationsLogarithmiques/composants/EtapeChampSimpleIneqLog";
import { EtapeChoixDeuxIneqLog } from "./generateurs64/inequationsLogarithmiques/composants/EtapeChoixDeuxIneqLog";
import { EtapeDeuxCasIneqLog } from "./generateurs64/inequationsLogarithmiques/composants/EtapeDeuxCasIneqLog";
import { EtapeIntervalleIneqLog } from "./generateurs64/inequationsLogarithmiques/composants/EtapeIntervalleIneqLog";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE_LOG, OPTION_E_POSSIBLE, OPTION_E_VIDE, aideNiveau1, aideNiveau2, consigneEcran, contenuRecapPhase, formatEnonceLatex } from "./generateurs64/inequationsLogarithmiques/ui/formatInequationsLogarithmiques";
import { formatEnsembleReelLatex } from "../6e-6h/ui6e/formatEnsembleReel";
import { calculerRecapitulatifInequationsLogarithmiques, calculerSegmentsProgressionInequationsLogarithmiques } from "./generateurs64/inequationsLogarithmiques/ui/recapitulatifInequationsLogarithmiques";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeInequationsLog, phasesInequationLog } from "./generateurs64/inequationsLogarithmiques/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilInequationsLogarithmiques } from "../6e-6h/generateurs6e/profilsEvaluationLogarithmes";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen6Log", profilInequationsLogarithmiques);

/** Séquence RÉELLEMENT traversée par la famille de l'exercice courant — même reconstruction que
 * `sequencePourExercice` (`ui6e/recapitulatifInequationsLogarithmiques.ts`, non exporté), répliquée
 * ICI à partir de `phaseInitiale`/`phaseApres` pour aligner l'index des segments de
 * `ProgressionPuces` sur celui de `historique`/`aideUtiliseeParPhase`. */
function sequencePourExercice(exercice: Parameters<typeof phaseInitiale>[0]): PhaseInequationLogarithmique[] {
  const phases: PhaseInequationLogarithmique[] = [];
  let phase: PhaseInequationLogarithmique | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase, exercice);
  }
  return phases;
}

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionInequationLogarithmique {
  return demarrerSessionInequationLogarithmique(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceInequationLogarithmique));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/inequationsLogarithmiques/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionInequationLogarithmique {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionInequationLogarithmique(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceInequationLogarithmique, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

/** Format court "votre réponse" pour l'écran "fConclure" (`ReponseCasBaseLog`, `core6e/inequationsLogarithmiques.types.ts`). */
function formatCasBaseLog(r: { estVide: boolean; ensemble: import("../6e-6h/core6e/ensembleReel.types").EnsembleReelGuide | null }): ReactNode {
  return r.estVide ? "∅" : r.ensemble ? <Katex expression={formatEnsembleReelLatex(r.ensemble)} /> : "";
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionInequationLogarithmique;
  revele: boolean;
}

/** Exemples de saisie — choisis HORS de l'espace des tirages (audit 6e ch. 3, point 8) : jamais une
 * réponse possible d'un exercice. `cCombiner` : n1∈[−4;4] et |n|≤6 dans les familles, donc 7/−9
 * n'apparaissent jamais ; `dReecrire` : racines 5 et −1/2 hors de [−3;3] ; `fSimplifier` : r≤10. */
const PLACEHOLDERS = {
  cCombiner: "ex : (x+7)*(2x-9)  ou  (x+7)/(2x-9)",
  dReecrire: "ex : 2y^2-9y-5<0",
  fSimplifier: "ex : (x+12)^2",
};

/** 6e (4h) : appli pilotée par `App64gen6` (inéquations exponentielles ET logarithmiques dans UN générateur) — `premier`
 * (exercice imposé) et `controle` (« Nouvel exercice » et variante choisie remontés à la parente, catalogue complet dans
 * le sélecteur), comme les applis copiées des 5e (6h) (`5e-6h/commun56/AppMixte56.tsx`). Sans ces props : comportement
 * d'origine. */
export function App64gen6Log({ premier, controle }: PropsAncienne<ExerciceInequationLogarithmique> = {}) {
  const [etat, setEtat] = useState<EtatSessionInequationLogarithmique>(() => (premier ? demarrerSessionInequationLogarithmique(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  /** Compteur d'exercices — entre dans la `key` de chaque écran pour que « Nouvel exercice » ou
   * « Générer » remonte toujours un écran vierge, même quand la phase ne change pas (audit 6e ch. 3,
   * point 3 : un choix de la famille E survivait d'un exercice E au suivant). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionInequationLogarithmique`, jamais dans le moteur. Remis à vide
   * à chaque nouvel exercice (mêmes endroits que `enAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Aide utilisée PAR PHASE DÉJÀ CLOSE — le moteur ne garde aucune trace persistante de l'aide une
   * fois la phase refermée (`niveauAide` est remis à 0 à chaque transition), capturé ICI au moment
   * exact de la clôture réelle (même garde que `terminerEtape`). Remis à vide comme `historique`. */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseInequationLogarithmique, boolean>>>({});

  function terminerEtape(nouvelEtat: EtatSessionInequationLogarithmique, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereRevelee;
      // `votreReponse`/`niveauAide` : UNIQUEMENT capturés dans la branche de transition RÉELLE —
      // jamais à chaque clic sur "Valider".
      if (votreReponse !== undefined) {
        const contenu = contenuRecapPhase(exercice, etat.phase);
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE_LOG[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? (contenu.latex !== null ? <Katex expression={contenu.latex} /> : contenu.texte) : undefined,
          },
        ]);
      }
      if (etat.niveauAide > 0) {
        setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: true }));
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      if (controle) {
        controle.suivant();
        return;
      }
      setEtat(nouvelleSession());
      setNumeroExercice((n) => n + 1);
      setHistorique([]);
      setAideUtiliseeParPhase({});
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    if (controle) {
      controle.variante(id);
      return;
    }
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionInequationLogarithmique(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const enonceLatex = formatEnonceLatex(exercice);
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxPhase(etat);
  const cle = `${numeroExercice}-${phase}`;
  const niveauAide = etat.niveauAide;
  const aide1 = aideNiveau1(phase, exercice);
  const aide2 = aideNiveau2(phase, exercice);
  const consigne = consigneEcran(phase, exercice);
  const onActiverAide = () => setEtat(activerAideSuivante(etat));

  const contenuRecap = contenuRecapPhase(exercice, phase);
  // Corrigé détaillé « comme au tableau » de l'étape (mêmes lignes que le papier, `corrigeDetaille.ts`),
  // affiché sous la réponse attendue quand elle est révélée.
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeInequationsLog(exercice), lettreEtape(phasesInequationLog(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: contenuRecap.latex !== null ? <Katex expression={contenuRecap.latex} /> : contenuRecap.texte,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionInequationsLogarithmiques`
  // avec `aideUtiliseeParPhase` capturé localement ci-dessus.
  const sequence = sequencePourExercice(exercice);
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionInequationsLogarithmiques(etat).map((segment, index) =>
    segment === "correcte" && aideUtiliseeParPhase[sequence[index]] ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Résoudre une inéquation exponentielle ou logarithmique</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={controle?.catalogue ?? CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifInequationsLogarithmiques(etat)} />
        {phase === "aCE" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseACE(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "aResoudre" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseAResoudre(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}

            {phase === "bCE" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseBCE(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "bResoudre" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseBResoudre(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}

            {phase === "cCE" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseCCE(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "cCombiner" && (
              <EtapeChampSimpleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                placeholder={PLACEHOLDERS.cCombiner}
                diagnostiquer={(texte) => (exercice.famille === "C" ? diagnostiquerCCombiner(exercice, texte) : "parse_error")}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(texte) => terminerEtape(soumettreReponseCCombiner(etat, texte), texte)}
                validation={validation}
              />
            )}
            {phase === "cComparer" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseCComparer(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}

            {phase === "dCE" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseDCE(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "dReecrire" && (
              <EtapeChampSimpleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                placeholder={PLACEHOLDERS.dReecrire}
                diagnostiquer={(texte) => (exercice.famille === "D" ? diagnostiquerDReecrire(exercice, texte) : "parse_error")}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(texte) => terminerEtape(soumettreReponseDReecrire(etat, texte), texte)}
                validation={validation}
              />
            )}
            {phase === "dResoudreY" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseDResoudreY(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "dConvertirX" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseDConvertirX(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}

            {phase === "eReconnaitre" && (
              <EtapeChoixDeuxIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                optionGauche={{ id: "vide", label: OPTION_E_VIDE }}
                optionDroite={{ id: "possible", label: OPTION_E_POSSIBLE }}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(id) => terminerEtape(soumettreReponseEReconnaitre(etat, id === "vide"), id === "vide" ? OPTION_E_VIDE : OPTION_E_POSSIBLE)}
                validation={validation}
              />
            )}
            {phase === "eResoudre" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseEResoudre(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}

            {phase === "fCE" && (
              <EtapeIntervalleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(reponse) => terminerEtape(soumettreReponseFCE(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                validation={validation}
              />
            )}
            {phase === "fSimplifier" && (
              <EtapeChampSimpleIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                placeholder={PLACEHOLDERS.fSimplifier}
                diagnostiquer={(texte) => (exercice.famille === "F" ? diagnostiquerFSimplifier(exercice, texte) : "parse_error")}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                onValider={(texte) => terminerEtape(soumettreReponseFSimplifier(etat, texte), texte)}
                validation={validation}
              />
            )}
            {phase === "fConclure" && (
              <EtapeDeuxCasIneqLog
                key={cle}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={onActiverAide}
                evaluerCas={(reponse) => (exercice.famille === "F" ? diagnostiquerFConclureParCas(exercice, reponse) : { superieur: false, inferieur: false })}
                onValider={(reponse) =>
                  terminerEtape(
                    soumettreReponseFConclure(etat, reponse),
                    <>
                      Cas &gt;1 : {formatCasBaseLog(reponse.casSuperieur)} ; Cas &lt;1 : {formatCasBaseLog(reponse.casInferieur)}
                    </>,
                  )
                }
                validation={validation}
              />
            )}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
