// Copie 6e (4h) de `6e-6h/App6gen10.tsx` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceInequationExponentielle } from "../6e-6h/core6e/inequationsExponentielles.types";
import type { PropsAncienne } from "../5e-6h/commun56/AppMixte56";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceInequationExponentielle } from "./generateurs64/inequationsExponentielles";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  tentativesMaxCourant,
  demarrerSessionInequationExponentielle,
  soumettreReponseAReconnaitre,
  soumettreReponseAResoudre,
  soumettreReponseBReconnaitre,
  soumettreReponseCfReconnaitre,
  soumettreReponseCkConclure,
  soumettreReponseCkRegrouper,
  soumettreReponseDConstantResoudre,
  soumettreReponseDConstantSigne,
  soumettreReponseDVariableSigne1,
  soumettreReponseDVariableSigne2,
  soumettreReponseDVariableTableau,
  soumettreReponseERegrouper,
  soumettreReponseExistence,
  soumettreReponseEResoudre,
} from "./generateurs64/inequationsExponentielles/moteur/sessionInequationsExponentielles";
import { phaseApres, phaseInitiale } from "../6e-6h/moteur6e/typesInequationsExponentielles";
import type { EtatSessionInequationExponentielle, PhaseInequationExponentielle } from "../6e-6h/moteur6e/typesInequationsExponentielles";
import { EtapeChampSimpleIneqExpo } from "./generateurs64/inequationsExponentielles/composants/EtapeChampSimpleIneqExpo";
import { EtapeChoixDeuxIneqExpo } from "./generateurs64/inequationsExponentielles/composants/EtapeChoixDeuxIneqExpo";
import { EtapeIntervalleIneqExpo } from "./generateurs64/inequationsExponentielles/composants/EtapeIntervalleIneqExpo";
import { EtapeSigneUnZeroIneqExpo } from "./generateurs64/inequationsExponentielles/composants/EtapeSigneUnZeroIneqExpo";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE_INEQ, aideNiveau1, aideNiveau2, consigneEcran, contenuRecapPhase, formatEnonceLatex } from "./generateurs64/inequationsExponentielles/ui/formatInequationsExponentielles";
import { formatEnsembleReelLatex } from "../6e-6h/ui6e/formatEnsembleReel";
import { calculerRecapitulatifInequationsExponentielles, calculerSegmentsProgressionInequationsExponentielles } from "./generateurs64/inequationsExponentielles/ui/recapitulatifInequationsExponentielles";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { MESSAGES_ILLISIBLE_EXPO } from "../6e-6h/components6e/RetourSaisieExpo";
import { lisibleNombre, lisibleRelation } from "../6e-6h/moteur6e/lectureSaisieExpo";
import { cibleInequationsExpo, cibleSigneUnZero } from "../6e-6h/ui6e/retoursExponentielles";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeInequationsExpo, etapesExistenceIneqExpo, lettrePhaseInequationExpo } from "./generateurs64/inequationsExponentielles/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilInequationsExponentielles } from "../6e-6h/generateurs6e/profilsEvaluationExponentielles";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen6Expo", profilInequationsExponentielles);

/** Séquence RÉELLEMENT traversée par la famille de l'exercice courant — même reconstruction que
 * `sequencePourExercice` (`ui6e/recapitulatifInequationsExponentielles.ts`, non exporté), répliquée
 * ICI à partir de `phaseInitiale`/`phaseApres` (déjà exportés par `typesInequationsExponentielles.ts`)
 * pour aligner l'index des segments de `ProgressionPuces` sur celui de `historique`/`aideUtiliseeParPhase`. */
function sequencePourExercice(exercice: Parameters<typeof phaseInitiale>[0]): PhaseInequationExponentielle[] {
  const phases: PhaseInequationExponentielle[] = [];
  let phase: PhaseInequationExponentielle | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase, exercice);
  }
  return phases;
}

/** Trois verdicts de l'écran « existence » et des premiers écrans de B et de C-f (même question,
 * mêmes options : l'écran ne trahit pas la famille). */
const VERDICTS = [
  { id: "vide", label: "Aucune solution" },
  { id: "reel", label: "Vraie pour tout réel x" },
  { id: "resoudre", label: "Il faut la résoudre" },
];

function libelleVerdict(id: string): string {
  return VERDICTS.find((v) => v.id === id)?.label ?? id;
}

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionInequationExponentielle {
  return demarrerSessionInequationExponentielle(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceInequationExponentielle));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son premier
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs6e/inequationsExponentielles/exportEvaluation.ts`), comme `App6gen14.tsx`. */
function sessionInitiale(): EtatSessionInequationExponentielle {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionInequationExponentielle(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceInequationExponentielle, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionInequationExponentielle;
  revele: boolean;
}

/** 6e (4h) : appli pilotée par `App64gen6` (inéquations exponentielles ET logarithmiques dans UN générateur) — `premier`
 * (exercice imposé) et `controle` (« Nouvel exercice » et variante choisie remontés à la parente, catalogue complet dans
 * le sélecteur), comme les applis copiées des 5e (6h) (`5e-6h/commun56/AppMixte56.tsx`). Sans ces props : comportement
 * d'origine. */
export function App64gen6Expo({ premier, controle }: PropsAncienne<ExerciceInequationExponentielle> = {}) {
  const [etat, setEtat] = useState<EtatSessionInequationExponentielle>(() => (premier ? demarrerSessionInequationExponentielle(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  /** Compteur d'exercices affichés : dans la `key` des écrans, pour vider la saisie même quand deux
   * exercices successifs commencent par le même écran. */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionInequationExponentielle`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice (mêmes endroits que `enAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Aide utilisée PAR PHASE DÉJÀ CLOSE — le moteur ne garde aucune trace persistante de l'aide une
   * fois la phase refermée (`niveauAide` est remis à 0 à chaque transition), capturé ICI au moment
   * exact de la clôture réelle (même garde que `terminerEtape`). Remis à vide comme `historique`. */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseInequationExponentielle, boolean>>>({});

  function terminerEtape(nouvelEtat: EtatSessionInequationExponentielle, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereRevelee;
      // `votreReponse`/`niveauAide` : UNIQUEMENT capturés dans la branche de transition RÉELLE —
      // jamais à chaque clic sur "Valider" (voir le garde ci-dessus).
      if (votreReponse !== undefined) {
        const contenu = contenuRecapPhase(exercice, etat.phase);
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE_INEQ[etat.phase],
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
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEtat(
      demarrerSessionInequationExponentielle(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)),
    );
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const enonceLatex = formatEnonceLatex(exercice);
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxCourant(etat);
  const cle = `${numeroExercice}-${phase}`;
  const champNombre = phase === "aReconnaitre";
  const niveauAide = etat.niveauAide;
  const aide1 = aideNiveau1(phase, exercice);
  const aide2 = aideNiveau2(phase, exercice);
  const consigne = consigneEcran(phase, exercice);
  const onActiverAide = () => setEtat(activerAideSuivante(etat));

  // Hook de debug dev-only (même patron que `App6gen23.tsx` et les autres générateurs 6e) — expose
  // l'exercice/la phase pour une vérification Playwright réelle sans re-parser le LaTeX affiché.
  // Jamais consommé par le code applicatif, seulement par un script de test externe.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen6?: unknown }).__debug64gen6 = { exercice, phase };
  }

  const contenuRecap = contenuRecapPhase(exercice, phase);

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={phase === "existence" ? lignesDeLEtape(etapesExistenceIneqExpo(exercice), "a") : lignesDeLEtape(correctionDetailleeInequationsExpo(exercice), lettrePhaseInequationExpo(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: contenuRecap.latex !== null ? <Katex expression={contenuRecap.latex} /> : contenuRecap.texte,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        // Corrigé détaillé « comme au tableau » de l'étape (mêmes lignes que le papier, `corrigeDetaille.ts`),
        // affiché sous la réponse attendue quand elle est révélée.
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionInequationsExponentielles`
  // (qui ne connaît que `etat`, pas l'aide déjà utilisée sur une phase désormais close) avec
  // `aideUtiliseeParPhase` capturé localement ci-dessus.
  const sequence = sequencePourExercice(exercice);
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionInequationsExponentielles(etat).map((segment, index) =>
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
        <RecapitulatifPanel entrees={calculerRecapitulatifInequationsExponentielles(etat)} />
        <div className="card-body">
          {phase === "aReconnaitre" && (
                <EtapeChampSimpleIneqExpo
                  key={cle}
                  lire={champNombre ? lisibleNombre : (texte) => lisibleRelation(texte, "x")}
                  messageIllisible={champNombre ? MESSAGES_ILLISIBLE_EXPO.nombre : MESSAGES_ILLISIBLE_EXPO.inequation}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  placeholder="exposant, ex : −2"
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(texte) => terminerEtape(soumettreReponseAReconnaitre(etat, texte), texte)}
                  validation={validation}
                />
              )}
              {phase === "aResoudre" && (
                <EtapeIntervalleIneqExpo
                  key={cle}
                  cible={(ensemble) => cibleInequationsExpo(exercice, phase, ensemble)}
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

              {phase === "existence" && (
                <EtapeChoixDeuxIneqExpo
                  key={cle}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  optionGauche={VERDICTS[0]}
                  optionDroite={VERDICTS[1]}
                  optionTroisieme={VERDICTS[2]}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(id) => terminerEtape(soumettreReponseExistence(etat, id === "resoudre"), libelleVerdict(id))}
                  validation={validation}
                />
              )}
              {phase === "bReconnaitre" && (
                <EtapeChoixDeuxIneqExpo
                  key={cle}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  optionGauche={VERDICTS[0]}
                  optionDroite={VERDICTS[1]}
                  optionTroisieme={VERDICTS[2]}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(id) => terminerEtape(soumettreReponseBReconnaitre(etat, id === "vide"), libelleVerdict(id))}
                  validation={validation}
                />
              )}

              {phase === "cfReconnaitre" && (
                <EtapeChoixDeuxIneqExpo
                  key={cle}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  optionGauche={VERDICTS[0]}
                  optionDroite={VERDICTS[1]}
                  optionTroisieme={VERDICTS[2]}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(id) => terminerEtape(soumettreReponseCfReconnaitre(etat, id === "reel"), libelleVerdict(id))}
                  validation={validation}
                />
              )}

              {phase === "ckRegrouper" && (
                <EtapeChampSimpleIneqExpo
                  key={cle}
                  lire={champNombre ? lisibleNombre : (texte) => lisibleRelation(texte, "x")}
                  messageIllisible={champNombre ? MESSAGES_ILLISIBLE_EXPO.nombre : MESSAGES_ILLISIBLE_EXPO.inequation}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  placeholder="inéquation comparée à 1"
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(texte) => terminerEtape(soumettreReponseCkRegrouper(etat, texte), texte)}
                  validation={validation}
                />
              )}
              {phase === "ckConclure" && (
                <EtapeChoixDeuxIneqExpo
                  key={cle}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  optionGauche={{ id: "reel", label: "Vraie pour tout x réel (ℝ)" }}
                  optionDroite={{ id: "pasToujours", label: "Ce n'est pas toujours vrai" }}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(id) => terminerEtape(soumettreReponseCkConclure(etat, id === "reel"), id === "reel" ? "Vraie pour tout x réel (ℝ)" : "Ce n'est pas toujours vrai")}
                  validation={validation}
                />
              )}

              {phase === "dConstantSigne" && (
                <EtapeChoixDeuxIneqExpo
                  key={cle}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  optionGauche={{ id: "positif", label: "Toujours positif" }}
                  optionDroite={{ id: "negatif", label: "Toujours négatif" }}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(id) => terminerEtape(soumettreReponseDConstantSigne(etat, id as "positif" | "negatif"), id === "positif" ? "Toujours positif" : "Toujours négatif")}
                  validation={validation}
                />
              )}
              {phase === "dConstantResoudre" && (
                <EtapeIntervalleIneqExpo
                  key={cle}
                  cible={(ensemble) => cibleInequationsExpo(exercice, phase, ensemble)}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(reponse) => terminerEtape(soumettreReponseDConstantResoudre(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                  validation={validation}
                />
              )}

              {phase === "dVariableSigne1" && (
                <EtapeSigneUnZeroIneqExpo
                  key={cle}
                  lire={lisibleNombre}
                  messageIllisible={MESSAGES_ILLISIBLE_EXPO.nombre}
                  cible={(r) => cibleSigneUnZero(exercice, phase, r.zeroTexte)}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(reponse) =>
                    terminerEtape(
                      soumettreReponseDVariableSigne1(etat, reponse),
                      `zéro = ${reponse.zeroTexte} ; ${reponse.sens === "negatif_puis_positif" ? "Négatif avant, positif après" : "Positif avant, négatif après"}`,
                    )
                  }
                  validation={validation}
                />
              )}
              {phase === "dVariableSigne2" && (
                <EtapeSigneUnZeroIneqExpo
                  key={cle}
                  lire={lisibleNombre}
                  messageIllisible={MESSAGES_ILLISIBLE_EXPO.nombre}
                  cible={(r) => cibleSigneUnZero(exercice, phase, r.zeroTexte)}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(reponse) =>
                    terminerEtape(
                      soumettreReponseDVariableSigne2(etat, reponse),
                      `zéro = ${reponse.zeroTexte} ; ${reponse.sens === "negatif_puis_positif" ? "Négatif avant, positif après" : "Positif avant, négatif après"}`,
                    )
                  }
                  validation={validation}
                />
              )}
              {phase === "dVariableTableau" && (
                <EtapeIntervalleIneqExpo
                  key={cle}
                  cible={(ensemble) => cibleInequationsExpo(exercice, phase, ensemble)}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(reponse) => terminerEtape(soumettreReponseDVariableTableau(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
                  validation={validation}
                />
              )}

              {phase === "eRegrouper" && (
                <EtapeChampSimpleIneqExpo
                  key={cle}
                  lire={champNombre ? lisibleNombre : (texte) => lisibleRelation(texte, "x")}
                  messageIllisible={champNombre ? MESSAGES_ILLISIBLE_EXPO.nombre : MESSAGES_ILLISIBLE_EXPO.inequation}
                  consigneEcran={consigne}
                  enonceLatex={enonceLatex}
                  placeholder="inéquation comparée à 1"
                  aideNiveau1={aide1}
                  aideNiveau2={aide2}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={niveauAide}
                  niveauAideMax={NIVEAU_AIDE_MAX}
                  onActiverAide={onActiverAide}
                  onValider={(texte) => terminerEtape(soumettreReponseERegrouper(etat, texte), texte)}
                  validation={validation}
                />
              )}
              {phase === "eResoudre" && (
                <EtapeIntervalleIneqExpo
                  key={cle}
                  cible={(ensemble) => cibleInequationsExpo(exercice, phase, ensemble)}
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
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
