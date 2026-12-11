import { useState } from "react";
import type { ReactNode } from "react";
import type { ExerciceDomaineDefinition, SlotCE } from "./core5e/domaineDefinition.types";
import type { ReglagesSession5e } from "./core5e/session5e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceDomaineDefinition } from "./generateurs5e/domaineDefinition";
import { SelecteurVarianteDev } from "./components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionDomaineDefinition,
  niveauAideMaxCE,
  niveauAideMaxDomf,
  niveauAideMaxResolution,
  soumettreReponseCE,
  TENTATIVES_ECRAN_CE,
  soumettreReponseDomf,
  soumettreReponseResolution,
} from "./moteur5e/sessionDomaineDefinition";
import type { ReponseResolution } from "./moteur5e/sessionDomaineDefinition";
import type { ReponseCE } from "./moteur5e/verificationDomaineDefinition";
import type { EtatSessionDomaineDefinition, PhaseDomaineDefinition } from "./moteur5e/typesDomaineDefinition";
import { EtapeCEDomaineDefinition } from "./components5e/EtapeCEDomaineDefinition";
import { EtapeResolutionDomaineDefinition } from "./components5e/EtapeResolutionDomaineDefinition";
import { EtapeDomfDomaineDefinition } from "./components5e/EtapeDomfDomaineDefinition";
import { GrilleQuotientDomfRecap } from "./components5e/GrilleQuotientDomfRecap";
import { formatConditionsLatex, formatConditionsToujoursVraiesLatex, formatDomfLatex, formatEnsembleReelLatex, formatResolutionAttendueLatex } from "./ui5e/formatDomaineDefinition";
import { Katex } from "./components/Katex";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeDomaineDefinition, lettrePhaseDomaine } from "./generateurs5e/domaineDefinition/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { cibleCE5gen1 } from "./ui5e/retoursFonctions1";
import { RenduFragments } from "../4e/components/RenduFragments";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilDomaineDefinition } from "./generateurs5e/profilsEvaluationFonctions1-2";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("5gen1", profilDomaineDefinition);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionDomaineDefinition {
  return demarrerSessionDomaineDefinition(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceDomaineDefinition));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs5e/domaineDefinition/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionDomaineDefinition {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionDomaineDefinition(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceDomaineDefinition, construireAvecFamilleId));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionDomaineDefinition;
  revele: boolean;
}

/** Reproduit exactement ce que `ResultatPanelDomaineDefinition` affichait pour UNE phase donnée,
 * scopé à l'exercice/phase qui vient juste de se terminer (`etat.exerciceCourant`/`etat.phase`,
 * jamais `enAttente.etatSuivant`). */
/** Fragments LaTeX reliés par « et » écrit en TEXTE (jamais de prose en mode math). */
function joindreParEt(termes: string[]): ReactNode {
  return termes.map((t, i) => (
    <span key={i}>
      {i > 0 && " et "}
      <Katex expression={t} />
    </span>
  ));
}

function reponseAttenduePhase(exercice: ExerciceDomaineDefinition, phase: PhaseDomaineDefinition): ReactNode {
  if (phase === "ce") {
    if (exercice.aucuneCE) {
      const toujoursVraies = formatConditionsToujoursVraiesLatex(exercice);
      return toujoursVraies.length > 0 ? (
        <>Aucune CE (ou {joindreParEt(toujoursVraies)}, condition toujours vraie)</>
      ) : (
        <>Aucune CE</>
      );
    }
    return joindreParEt(formatConditionsLatex(exercice));
  }
  if (phase === "resolution") {
    if (exercice.famille === "fractionSousRacine") return <GrilleQuotientDomfRecap exercice={exercice} />;
    return joindreParEt(formatResolutionAttendueLatex(exercice) ?? []);
  }
  return <Katex expression={formatDomfLatex(exercice.domf)} />;
}

/** Signal `revele` de la phase qui vient JUSTE de se terminer (`phaseFinie` = `etat.phase` AVANT
 * la transition) — "ce"/"resolution" l'exposent directement sur `nouvelEtat` ; "domf" clôture
 * toujours l'exercice (`cloturerExerciceOuSuivant`), donc seul le dernier `resultats[...]` le
 * porte encore. */
function releveRevelePhase(nouvelEtat: EtatSessionDomaineDefinition, phaseFinie: PhaseDomaineDefinition): boolean {
  if (phaseFinie === "ce") return nouvelEtat.ceRevele;
  if (phaseFinie === "resolution") return nouvelEtat.resolutionRevele;
  return nouvelEtat.resultats[nouvelEtat.resultats.length - 1].domfRevele;
}

/** Ordre d'affichage des puces de progression — même ordre que la vraie séquence des phases du
 * générateur (`phaseApresCE`, `moteur5e/typesDomaineDefinition.ts`, et les affectations `phase:` de
 * `moteur5e/sessionDomaineDefinition.ts`) : "ce" toujours en premier, puis "resolution" (sautée pour
 * la plupart des familles/instances — reste alors "a-venir" indéfiniment pour cet exercice, aucun
 * score n'étant jamais posé), puis "domf" (dernière phase, clôture toujours l'exercice — pas de
 * champ `scoreDomfExercice` dédié au niveau session, donc toujours "courante" ou "a-venir", jamais
 * "revele"/"correcte" avant la fin). */
const ORDRE_PHASES: PhaseDomaineDefinition[] = ["ce", "resolution", "domf"];

/** Même lecture que `releveRevelePhase` ci-dessus pour `scoreXxxExercice`/`xxxRevele` — jamais une
 * valeur recalculée séparément. "aide" (3e état, jaune) dès que l'aide a été utilisée
 * (`niveauAideXxx > 0`) sur une étape close correcte — "domf" n'a pas de champ `scoreDomfExercice`
 * dédié au niveau session (voir commentaire au-dessus de `ORDRE_PHASES`), donc jamais "aide" ici
 * (toujours "courante"/"a-venir" avant la fin, comme déjà noté). */
function calculerSegmentsProgression(etat: EtatSessionDomaineDefinition): EtatPuceProgression[] {
  return ORDRE_PHASES.map((phase) => {
    if (phase === etat.phase) return "courante";
    const score = phase === "ce" ? etat.scoreCEExercice : phase === "resolution" ? etat.scoreResolutionExercice : null;
    if (score === null) return "a-venir";
    const revele = phase === "ce" ? etat.ceRevele : etat.resolutionRevele;
    if (revele) return "revele";
    const aideUtilisee = phase === "ce" ? etat.niveauAideCE > 0 : etat.niveauAideResolution > 0;
    return aideUtilisee ? "aide" : "correcte";
  });
}

/** Titre affiché sur la fiche de consultation en lecture seule (`FicheReponseEcran`) — "domf"
 * n'apparaît jamais ici en pratique (dernière phase, jamais poussée dans l'historique, voir
 * `terminerEtape` ci-dessous), mais le type doit couvrir les 4 valeurs de `PhaseDomaineDefinition`. */
const TITRE_PHASE: Record<PhaseDomaineDefinition, string> = {
  ce: "Conditions d'existence",
  resolution: "Résolution",
  domf: "Domaine de définition",
  termine: "",
};

function slotsDeLExercice(exercice: ExerciceDomaineDefinition): SlotCE[] {
  return exercice.famille === "pasDeCE" ? [] : exercice.slots;
}

/** Formate la réponse de l'élève à l'écran "ce", même style que `formatSlotConditionLatex`
 * (ui5e/formatDomaineDefinition.ts) mais en texte brut (pas de KaTeX nécessaire, un symbole suffit). */
function formatReponseCE(exercice: ExerciceDomaineDefinition, reponse: ReponseCE): string {
  if (reponse.aucuneCE) return "Aucune CE";
  const slots = slotsDeLExercice(exercice);
  return reponse.lignes.map((l) => `${slots.find((s) => s.id === l.slotId)?.texte ?? l.slotId} ${l.symbole} 0`).join(" ; ");
}

/** Formate la réponse de l'élève à l'écran "resolution" — n'est en pratique jamais appelée que
 * pour "fractionSousRacine"/"racineSurFraction" (seules familles à garder cet écran, voir
 * `phaseApresCE`) ; les 2 autres branches ("ensemble" simple) sont un repli défensif jamais
 * atteint pour ce générateur dans sa configuration actuelle. */
function formatReponseResolution(reponse: ReponseResolution): ReactNode {
  if (reponse.famille === "fractionSousRacine") {
    return `N : ${reponse.grille.ligneNumerateur.join(" ")} ; D : ${reponse.grille.ligneDenominateur.join(" ")} ; Q : ${reponse.grille.ligneQuotient.join(" ")}`;
  }
  if (reponse.famille === "racineSurFraction") {
    return joindreParEt([`x\\in ${formatEnsembleReelLatex(reponse.radicande)}`, `x\\in ${formatEnsembleReelLatex(reponse.denominateur)}`]);
  }
  return <Katex expression={`x\\in ${formatEnsembleReelLatex(reponse.ensemble)}`} />;
}

export function App5gen1() {
  const [etat, setEtat] = useState<EtatSessionDomaineDefinition>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  // Compteur de génération — le panneau dev "forcer une variante" peut remplacer `exerciceCourant`
  // sans jamais changer `phase` (toujours "ce" avant ET après, les 6 familles démarrant toutes sur
  // cet écran) : sans clé dédiée, React réutilise l'instance déjà montée d'`EtapeCEDomaineDefinition`
  // au lieu de la remonter, laissant son état interne (`lignes`, notamment `slotId`) figé sur
  // l'exercice PRÉCÉDENT — même classe de bug que gen53 (4e)/5gen6/5gen7 ("composant d'écran partagé
  // non remonté entre phases"), ici entre deux exercices plutôt qu'entre deux écrans.
  const [generationExercice, setGenerationExercice] = useState(0);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionDomaineDefinition`, jamais dans le moteur : la saisie de
   * l'élève n'a aucune autre utilité une fois l'étape close. Remis à vide à chaque nouvel exercice,
   * comme `enAttente`/`generationExercice`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Dernière réponse de l'écran « CE » (choix fermés, une tentative) : message ciblé sous la réponse révélée. */
  const [derniereCE, setDerniereCE] = useState<ReponseCE | null>(null);

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * RÉELLEMENT (`transitionDEcran`) — jamais à chaque clic sur "Valider" (voir le commentaire
   * équivalent d'`AppAnalyseFonction.tsx`, même garde). Jamais appelée pour "domf" (dernière phase,
   * jamais visible comme puce close avant la fin de l'exercice — voir `calculerSegmentsProgression`
   * — donc jamais passée à l'historique par son `onValider` ci-dessous). */
  function terminerEtape(nouvelEtat: EtatSessionDomaineDefinition, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = releveRevelePhase(nouvelEtat, etat.phase);
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: TITRE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? reponseAttenduePhase(etat.exerciceCourant, etat.phase) : undefined,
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
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  const exercice: ExerciceDomaineDefinition = etat.exerciceCourant;
  const cibleCE = enAttente?.revele && etat.phase === "ce" && derniereCE ? cibleCE5gen1(exercice, derniereCE) : null;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeDomaineDefinition(exercice), lettrePhaseDomaine(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(cibleCE
          ? {
              messageRevele: (
                <span>
                  Ce n'était pas la bonne réponse (une seule tentative sur un choix fermé). <RenduFragments fragments={cibleCE} />
                </span>
              ),
            }
          : {}),
        reponseAttendue: reponseAttenduePhase(exercice, etat.phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e — Entraînement</p>
        <h1 className="app-title">Domaine de définition</h1>
        <ProgressionPuces segments={calculerSegmentsProgression(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev
        options={CATALOGUE_FAMILLES}
        onGenerer={(id) => {
          setEnAttente(null);
          setHistorique([]);
          setGenerationExercice((g) => g + 1);
          setEtat(demarrerSessionDomaineDefinition(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id), id)));
        }}
      />
      <main className="card">
        <div className="card-body">
          {etat.phase === "ce" && (
            <EtapeCEDomaineDefinition
              key={generationExercice}
              exercice={exercice}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={TENTATIVES_ECRAN_CE}
              niveauAide={etat.niveauAideCE}
              niveauAideMax={niveauAideMaxCE(exercice)}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              donnees={
                <div className="equation-box">
                  <Katex expression={exercice.fLatex} block />
                </div>
              }
              onValider={(reponse) => {
                setDerniereCE(reponse);
                terminerEtape(soumettreReponseCE(etat, reponse), formatReponseCE(exercice, reponse));
              }}
              validation={validation}
            />
          )}
          {etat.phase === "resolution" && (
            <EtapeResolutionDomaineDefinition
              key={generationExercice}
              exercice={exercice}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAideResolution}
              niveauAideMax={niveauAideMaxResolution(exercice)}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              donnees={
                <div className="equation-box">
                  <Katex expression={exercice.fLatex} block />
                </div>
              }
              onValider={(reponse) => terminerEtape(soumettreReponseResolution(etat, reponse), formatReponseResolution(reponse))}
              validation={validation}
            />
          )}
          {etat.phase === "domf" && (
            <EtapeDomfDomaineDefinition
              key={generationExercice}
              exercice={exercice}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAideDomf}
              niveauAideMax={niveauAideMaxDomf(exercice)}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              donnees={
                <div className="equation-box">
                  <Katex expression={exercice.fLatex} block />
                </div>
              }
              onValider={(reponse) => terminerEtape(soumettreReponseDomf(etat, reponse))}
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
