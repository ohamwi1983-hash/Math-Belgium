import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "./core6e/session6e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceInjectiviteFonctions } from "./generateurs6e/injectiviteFonctions";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  demarrerSessionInjectiviteFonctions,
  soumettreReponseBijection,
  soumettreReponseDomaine,
  soumettreReponseImage,
  soumettreReponseInjective,
  soumettreReponseReciproque,
  tentativesMaxCourant,
} from "./moteur6e/sessionInjectiviteFonctions";
import { ORDRE_PHASES_INJECTIVITE } from "./moteur6e/typesInjectiviteFonctions";
import type { EtatSessionInjectiviteFonctions, PhaseInjectiviteFonctions } from "./moteur6e/typesInjectiviteFonctions";
import { Katex } from "./components/Katex";
import { EtapeBijectionInjectiviteFonctions } from "./components6e/EtapeBijectionInjectiviteFonctions";
import { EtapeEnsembleCyclo } from "./components6e/EtapeEnsembleCyclo";
import { RenduFragments } from "./components/RenduFragments";
import { diagnostiquerEnsembleReelGuide } from "./moteur6e/verificationEnsembleReel";
import { AIDE_IMAGE_1, aideDomaine1, aideDomaine2, aideImage2, cibleDomaine, cibleImage } from "./ui6e/aidesInjectiviteFonctions";
import { CONSIGNE_ECRAN_DOMAINE, CONSIGNE_ECRAN_IMAGE, CONSIGNE_GENERALE, formatFLatexAffichage } from "./ui6e/formatInjectiviteFonctions";
import { EtapeInjectiveInjectiviteFonctions } from "./components6e/EtapeInjectiveInjectiviteFonctions";
import { EtapeReciproqueInjectiviteFonctions } from "./components6e/EtapeReciproqueInjectiviteFonctions";
import { SelecteurVarianteDev } from "./components6e/SelecteurVarianteDev";
import { formatEnsembleReelLatex } from "./ui6e/formatEnsembleReel";
import { calculerRecapitulatifInjectiviteFonctions, calculerSegmentsProgressionInjectiviteFonctions } from "./ui6e/recapitulatifInjectiviteFonctions";
import { RecapitulatifPanel } from "./components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { correctionDetailleeInjectiviteFonctions } from "./generateurs6e/injectiviteFonctions/corrigeDetaille";
import { formatReciproqueLatex } from "./ui6e/formatInjectiviteFonctions";

/** Libellé par phase pour la fiche de consultation (`FicheReponseEcran`) — même vocabulaire que
 * `LIBELLE_PHASE` de `ui6e/recapitulatifInjectiviteFonctions.ts`, complété pour "bijection" (seule
 * phase absente de ce récapitulatif, qui n'a pas de champ "Partiel" côté moteur). */
function libellePhaseInjectiviteFonctions(phase: PhaseInjectiviteFonctions): string {
  switch (phase) {
    case "domaine":
      return "Domaine";
    case "injective":
      return "Injectivité";
    case "reciproque":
      return "Réciproque";
    case "image":
      return "Image";
    case "bijection":
      return "Bijection";
  }
}

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionInjectiviteFonctions {
  return demarrerSessionInjectiviteFonctions(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceInjectiviteFonctions));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son premier
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs6e/injectiviteFonctions/exportEvaluation.ts`), comme `App6gen14.tsx`. */
function sessionInitiale(): EtatSessionInjectiviteFonctions {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionInjectiviteFonctions(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceInjectiviteFonctions, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionInjectiviteFonctions;
  revele: boolean;
}

export function App6gen1() {
  const [etat, setEtat] = useState<EtatSessionInjectiviteFonctions>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionInjectiviteFonctions`, jamais dans le moteur : la saisie de
   * l'élève n'a aucune autre utilité une fois l'étape close. Remis à vide à chaque nouvel exercice
   * (mêmes endroits que `enAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Aide utilisée PAR PHASE DÉJÀ CLOSE — contrairement à la référence 4e, le moteur ne garde
   * aucune trace persistante de l'aide une fois la phase refermée (`niveauAide` est remis à 0 à
   * chaque transition, voir `avancerPhase`, `sessionInjectiviteFonctions.ts`) : capturé ICI, côté
   * UI, au moment exact de la clôture réelle (même garde que `terminerEtape`), avant que l'état ne
   * soit remplacé. Remis à vide à chaque nouvel exercice, comme `historique`. */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseInjectiviteFonctions, boolean>>>({});

  function terminerEtape(nouvelEtat: EtatSessionInjectiviteFonctions, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // Le champ "Partiel" correspondant à la phase qui VIENT de se clore (`etat.phase`, pas
      // `nouvelEtat.phase`) — sauf "bijection", dernière phase, dont la révélation n'est jamais
      // stockée en "Partiel" mais directement dans le `resultats` qui vient d'être poussé (voir
      // `avancerPhase`/`cloturerExerciceOuSuivant`, `sessionInjectiviteFonctions.ts`).
      const revele =
        etat.phase === "domaine"
          ? (nouvelEtat.reveleDomainePartiel as boolean)
          : etat.phase === "injective"
            ? (nouvelEtat.reveleInjectivePartiel as boolean)
            : etat.phase === "reciproque"
              ? (nouvelEtat.reveleReciproquePartiel as boolean)
              : etat.phase === "image"
                ? (nouvelEtat.reveleImagePartiel as boolean)
                : nouvelEtat.resultats[nouvelEtat.resultats.length - 1].reveleBijection;
      // `votreReponse`/`niveauAide` : UNIQUEMENT capturés ici, dans la branche de transition
      // RÉELLE — jamais à chaque clic sur "Valider" (tant qu'il reste des tentatives, une réponse
      // fausse renvoie `{...etat, etapeCourante}` sans clore la phase, et `onValider` est quand
      // même rappelée par les composants `EtapeXxx` à chaque tentative).
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: libellePhaseInjectiviteFonctions(etat.phase),
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? reponseAttenduePhase(etat.phase) : undefined,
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
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeParPhase({});
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEtat(demarrerSessionInjectiviteFonctions(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxCourant(etat);
  const niveauAideMax = NIVEAU_AIDE_MAX[etat.phase];
  const donnees = (
    <div className="equation-box">
      <Katex expression={formatFLatexAffichage(exercice)} />
    </div>
  );

  const reponseAttenduePhase = (phase: typeof etat.phase) => {
    switch (phase) {
      case "domaine":
        return <Katex expression={formatEnsembleReelLatex(exercice.domaine)} />;
      case "injective":
        return exercice.injective ? (
          "Oui"
        ) : (
          <>
            Non — injective sur <Katex expression={formatEnsembleReelLatex(exercice.intervalleGauche)} /> ou sur{" "}
            <Katex expression={formatEnsembleReelLatex(exercice.intervalleDroite)} />
          </>
        );
      case "reciproque":
        return <Katex expression={`f^{-1}(x)=${formatReciproqueLatex(exercice, etat.coteChoisi)}`} />;
      case "image":
        return <Katex expression={formatEnsembleReelLatex(exercice.image)} />;
      case "bijection":
      default:
        return (
          <>
            Sur <Katex expression={formatEnsembleReelLatex(exercice.intervalleGauche)} /> (ou{" "}
            <Katex expression={formatEnsembleReelLatex(exercice.intervalleDroite)} />
            {") dans "}
            <Katex expression={formatEnsembleReelLatex(exercice.image)} />
          </>
        );
    }
  };

  // Corrigé détaillé « comme au tableau » de l'écran (source unique avec le papier) ; la réciproque
  // est écrite sur la moitié choisie par l'élève à l'écran « injective ».
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return (
    <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeInjectiviteFonctions(exercice, etat.coteChoisi), lettreEtape(ORDRE_PHASES_INJECTIVITE.indexOf(etat.phase)))} />
  );
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: reponseAttenduePhase(etat.phase),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `ui6e/recapitulatifInjectiviteFonctions.ts`
  // (qui ne connaît que `etat`, pas l'aide déjà utilisée sur une phase désormais close) avec
  // `aideUtiliseeParPhase` capturé localement ci-dessus — jamais pour "revele"/"courante"/"a-venir".
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionInjectiviteFonctions(etat).map((segment, index) =>
    segment === "correcte" && aideUtiliseeParPhase[ORDRE_PHASES_INJECTIVITE[index]] ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e — Entraînement</p>
        <h1 className="app-title">Fonctions injectives / surjectives / bijectives</h1>
        <p className="app-subtitle">Chapitre 1 — Fonctions réciproques & cyclométriques</p>
        <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifInjectiviteFonctions(etat)} />
        <div className="card-body">
          {etat.phase === "domaine" && (
            <EtapeEnsembleCyclo
              key={etat.phase}
              consigneGenerale={<RenduFragments fragments={CONSIGNE_GENERALE} />}
              blocDonnees={donnees}
              consigneEcran={CONSIGNE_ECRAN_DOMAINE}
              label="\text{dom}\,f="
              diagnostiquer={(r) => diagnostiquerEnsembleReelGuide(r, exercice.domaine)}
              cible={(r) => cibleDomaine(exercice, r)}
              aide1={aideDomaine1(exercice)}
              aide2={aideDomaine2(exercice)}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMax}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseDomaine(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
              validation={validation}
            />
          )}
          {etat.phase === "injective" && (
            <EtapeInjectiveInjectiviteFonctions
              key={etat.phase}
              exercice={exercice}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMax}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) =>
                terminerEtape(
                  soumettreReponseInjective(etat, reponse),
                  reponse.ouiNon ? (
                    "Oui"
                  ) : (
                    <>Non — <Katex expression={formatEnsembleReelLatex(reponse.intervalle!)} /></>
                  ),
                )
              }
              validation={validation}
            />
          )}
          {etat.phase === "reciproque" && (
            <EtapeReciproqueInjectiviteFonctions
              key={etat.phase}
              exercice={exercice}
              coteChoisi={etat.coteChoisi}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMax}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseReciproque(etat, reponse), `f⁻¹(x) = ${reponse}`)}
              validation={validation}
            />
          )}
          {etat.phase === "image" && (
            <EtapeEnsembleCyclo
              key={etat.phase}
              consigneGenerale={<RenduFragments fragments={CONSIGNE_GENERALE} />}
              blocDonnees={donnees}
              consigneEcran={CONSIGNE_ECRAN_IMAGE}
              label="\text{Im}\,f="
              diagnostiquer={(r) => diagnostiquerEnsembleReelGuide(r, exercice.image)}
              cible={(r) => cibleImage(exercice, r)}
              aide1={AIDE_IMAGE_1}
              aide2={aideImage2(exercice)}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMax}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseImage(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
              validation={validation}
            />
          )}
          {etat.phase === "bijection" && (
            <EtapeBijectionInjectiviteFonctions
              key={etat.phase}
              exercice={exercice}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMax}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) =>
                terminerEtape(
                  soumettreReponseBijection(etat, reponse),
                  <>
                    X : <Katex expression={formatEnsembleReelLatex(reponse.x)} /> ; Y : <Katex expression={formatEnsembleReelLatex(reponse.y)} />
                  </>,
                )
              }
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
