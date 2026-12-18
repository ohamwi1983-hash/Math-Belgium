// Copie 6e (4h) de `6e-6h/App6gen7.tsx` (64gen7 ← 6gen7, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import {
  CATALOGUE_FAMILLES,
  construireAvecFamilleId,
  genererExerciceDomaineDeriveeExponentielle,
} from "./generateurs64/domaineDeriveeExponentielles";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  tentativesMaxCourant,
  demarrerSessionDomaineDeriveeExponentielle,
  soumettreReponseADerivee,
  soumettreReponseBDerivee,
  soumettreReponseCAssemblage,
  soumettreReponseCFacteurs,
  soumettreReponseDAssemblage,
  soumettreReponseDND,
  soumettreReponseDomaine,
  soumettreReponseEDerivee,
  soumettreReponseESimplifier,
  soumettreReponseFDerivee,
} from "./generateurs64/domaineDeriveeExponentielles/moteur/sessionDomaineDeriveeExponentielles";
import type { EtatSessionDomaineDeriveeExponentielle, PhaseDomaineDeriveeExponentielle } from "../6e-6h/moteur6e/typesDomaineDeriveeExponentielles";
import { phaseApres, phaseInitiale } from "../6e-6h/moteur6e/typesDomaineDeriveeExponentielles";
import type { ReponseDeuxChamps } from "../6e-6h/moteur6e/verificationDomaineDeriveeExponentielles";
import { EtapeChampDomaineDerivee } from "./generateurs64/domaineDeriveeExponentielles/composants/EtapeChampDomaineDerivee";
import { EtapeDeuxChampsDomaineDerivee } from "./generateurs64/domaineDeriveeExponentielles/composants/EtapeDeuxChampsDomaineDerivee";
import { EtapeDomaineDomaineDerivee } from "./generateurs64/domaineDeriveeExponentielles/composants/EtapeDomaineDomaineDerivee";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { correctionDetailleeDomaineDeriveeExponentielles, reponseAttendueDomaineDeriveeLatex, sequenceDomaineDeriveeExponentielles } from "./generateurs64/domaineDeriveeExponentielles/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { Katex } from "../6e-6h/components/Katex";
import { formatEnsembleReelTexte } from "../6e-6h/ui6e/formatEnsembleReel";
import {
  aideNiveau1,
  aideNiveau2,
  consigneEcran,
  etatActuel as calculerEtatActuel,
  formatFonctionLatex,
  labelsDeuxChamps,
} from "./generateurs64/domaineDeriveeExponentielles/ui/formatDomaineDeriveeExponentielles";
import { calculerRecapitulatifDomaineDeriveeExponentielle, calculerSegmentsProgressionDomaineDeriveeExponentielle } from "./generateurs64/domaineDeriveeExponentielles/ui/recapitulatifDomaineDeriveeExponentielles";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { MESSAGES_ILLISIBLE_EXPO } from "../6e-6h/components6e/RetourSaisieExpo";
import { lisibleExpression } from "../6e-6h/moteur6e/lectureSaisieExpo";
import { cibleDomaineDerivee } from "../6e-6h/ui6e/retoursExponentielles";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionDomaineDeriveeExponentielle {
  return demarrerSessionDomaineDeriveeExponentielle(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceDomaineDeriveeExponentielle));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son premier
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs6e/domaineDeriveeExponentielles/exportEvaluation.ts`), comme `App6gen14.tsx`. */
function sessionInitiale(): EtatSessionDomaineDeriveeExponentielle {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionDomaineDeriveeExponentielle(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceDomaineDeriveeExponentielle, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionDomaineDeriveeExponentielle;
  revele: boolean;
}

/** Reconstitue la séquence RÉELLEMENT traversée par CET exercice en bouclant `phaseInitiale`/
 * `phaseApres` jusqu'à "termine" — même technique que `ui6e/recapitulatifDomaineDeriveeExponentielles.ts`
 * (non exportée depuis ce fichier, reconstruite ici pour la puce "aide"). */
function sequencePourExercice(exercice: EtatSessionDomaineDeriveeExponentielle["exerciceCourant"]): PhaseDomaineDeriveeExponentielle[] {
  const phases: PhaseDomaineDeriveeExponentielle[] = [];
  let phase: PhaseDomaineDeriveeExponentielle | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase);
  }
  return phases;
}

/** `64gen7` (6e (4h), « Fonctions exponentielles et logarithmes ») : copie séparée de 6gen7 — « Domaine et dérivée de fonctions exponentielles » : familles A à E, F (cyclométrique) retirée (ex. 25, 26 du manuel 4h) ; catalogue réduit dans
 * `generateurs64/…/index.ts`, écrans, aides, corrigé et papier d'origine. */
export function App64gen7() {
  const [etat, setEtat] = useState<EtatSessionDomaineDeriveeExponentielle>(sessionInitiale);
  /** Compteur d'exercices affichés : dans la `key` des écrans, pour vider la saisie même quand deux
   * exercices successifs commencent par le même écran. */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionDomaineDeriveeExponentielle`, jamais dans le moteur (même principe que la
   * référence 4e, `AppAnalyseFonction.tsx`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function ajouterHistorique(votreReponse: string, nouvelEtat: EtatSessionDomaineDeriveeExponentielle) {
    const recap = calculerRecapitulatifDomaineDeriveeExponentielle(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: derniere.libelle,
        votreReponse,
        correcte: !derniere.revele,
        reponseAttendue: derniere.revele ? (derniere.estLatex ? <Katex expression={derniere.valeur} /> : derniere.valeur) : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionDomaineDeriveeExponentielle, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // La phase qui vient PRÉCISÉMENT de se fermer est `etat.phase` (pas `nouvelEtat.phase`) — son
      // détail vit soit dans `detailsPartiels` (écran intermédiaire), soit dans le `resultats` qui
      // vient d'être poussé (dernier écran de l'exercice), même principe que `App6gen6.tsx`.
      const exerciceVientDeFinir = nouvelEtat.resultats.length > etat.resultats.length;
      const detail = exerciceVientDeFinir
        ? nouvelEtat.resultats[nouvelEtat.resultats.length - 1].details[etat.phase]
        : nouvelEtat.detailsPartiels[etat.phase];
      // `nouvelEtat.phase !== etat.phase` (jamais seulement `exerciceVientDeFinir`/`terminee`) —
      // quand l'écran qui vient de clore est le DERNIER de l'exercice, `nouvelEtat.phase`/
      // `detailsPartiels` restent ceux d'AVANT cette soumission (voir `exerciceVientDeFinir`
      // ci-dessus) : `calculerRecapitulatifDomaineDeriveeExponentielle(nouvelEtat)` y verrait alors
      // l'écran précédent, pas celui qui vient de clore. Sans incidence pratique : cet écran est le
      // dernier, sa puce reste "courante" jusqu'au reset du nouvel exercice (jamais cliquable), même
      // principe que `App6gen58.tsx`/la référence 4e (`tableauSignes`, jamais de `votreReponse`
      // passé).
      if (votreReponse !== undefined && nouvelEtat.phase !== etat.phase) {
        ajouterHistorique(votreReponse, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: detail?.revele ?? false });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setNumeroExercice((n) => n + 1);
      setHistorique([]);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setEtat(
      demarrerSessionDomaineDeriveeExponentielle(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)),
    );
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  const enonceLatex = formatFonctionLatex(exercice);
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxCourant(etat);
  const cle = `${numeroExercice}-${phase}`;
  const niveauAide = etat.niveauAide;
  const aide1 = aideNiveau1(phase, exercice);
  const aide2 = aideNiveau2(phase, exercice);
  const consigne = consigneEcran(phase, exercice);
  const labels = labelsDeuxChamps(exercice);
  const etatActuelEcran = calculerEtatActuel(exercice, phase);

  // Panneau dev — expose l'exercice/la phase courants pour la vérification Playwright (même
  // principe que les autres générateurs 6e, ex. `App6gen23.tsx`).
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen7?: unknown }).__debug64gen7 = { exercice, phase };
  }

  const phasesDomaine = new Set(["aDomaine", "bDomaine", "cDomaine", "dDomaine", "eDomaine", "fDomaine"]);
  const phasesDeuxChamps = new Set(["cFacteurs", "dND"]);
  const phasesChampUnique = new Set(["aDerivee", "bDerivee", "cAssemblage", "dAssemblage", "eSimplifier", "eDerivee", "fDerivee"]);

  // Placeholders sans notation clavier ni rapport avec l'instance (audit 6e ch. 2, G7).
  const PLACEHOLDERS: Record<string, string> = {
    eSimplifier: "forme simplifiée de f(x)",
  };

  // Réplique exactement le contenu (par écran RÉELLEMENT traversé) de l'ancien
  // `ResultatPanelDomaineDeriveeExponentielle.tsx` — jamais une cible recalculée séparément.
  const reponseAttenduePhase = () => {
    // Réponse attendue = « Résultat » du corrigé détaillé de l'écran (même source que le papier) :
    // le domaine, ou la dérivée écrite en entier — plus de « vérifiée par équivalence numérique ».
    const formules = reponseAttendueDomaineDeriveeLatex(exercice, phase);
    if (formules.length === 0) return null;
    return (
      <span className="equation-box-termes">
        {formules.map((f, i) => (
          <Katex key={i} expression={f} />
        ))}
      </span>
    );
  };

  // Corrigé détaillé « comme au tableau » de l'écran (source unique avec le papier).
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeDomaineDeriveeExponentielles(exercice), lettreEtape(sequenceDomaineDeriveeExponentielles(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: reponseAttenduePhase(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  // "aide" (puce jaune) remplace "correcte" pour tout écran clos avec `niveauAide>0` —
  // `detailsPartiels[phase].niveauAide` (jamais recalculé depuis le score, voir le commentaire de
  // `DetailPhaseDomaineDeriveeExponentielle`, `typesDomaineDeriveeExponentielles.ts`).
  const sequencePhases = sequencePourExercice(exercice);
  const segments = calculerSegmentsProgressionDomaineDeriveeExponentielle(etat).map((segment, i) =>
    segment === "correcte" && (etat.detailsPartiels[sequencePhases[i]]?.niveauAide ?? 0) > 0 ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Domaine et dérivée de fonctions exponentielles</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifDomaineDeriveeExponentielle(etat)} />
        <div className="card-body">
          {phasesDomaine.has(phase) && (
            <EtapeDomaineDomaineDerivee
              key={cle}
              consigneEcran={consigne}
              enonceLatex={enonceLatex}
              etatActuel={etatActuelEcran}
              aideNiveau1={aide1}
              aideNiveau2={aide2}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseDomaine(etat, reponse), formatEnsembleReelTexte(reponse))}
              validation={validation}
            />
          )}

          {phasesDeuxChamps.has(phase) && (
            <EtapeDeuxChampsDomaineDerivee
              key={cle}
              consigneEcran={consigne}
              enonceLatex={enonceLatex}
              etatActuel={etatActuelEcran}
              labelA={labels.a}
              labelB={labels.b}
              lire={(texte) => lisibleExpression(texte, ["x"])}
              messageIllisible={MESSAGES_ILLISIBLE_EXPO.expressionX}
              aideNiveau1={aide1}
              aideNiveau2={aide2}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse: ReponseDeuxChamps) =>
                terminerEtape(
                  phase === "cFacteurs" ? soumettreReponseCFacteurs(etat, reponse) : soumettreReponseDND(etat, reponse),
                  `${labels.a} ${reponse.a} ; ${labels.b} ${reponse.b}`,
                )
              }
              validation={validation}
            />
          )}

          {phasesChampUnique.has(phase) && (
            <EtapeChampDomaineDerivee
              key={cle}
              consigneEcran={consigne}
              enonceLatex={enonceLatex}
              etatActuel={etatActuelEcran}
              placeholder={PLACEHOLDERS[phase] ?? "dérivée f′(x)"}
              lire={(texte) => lisibleExpression(texte, ["x"])}
              messageIllisible={MESSAGES_ILLISIBLE_EXPO.expressionX}
              cible={(texte) => cibleDomaineDerivee(exercice, phase, texte)}
              aideNiveau1={aide1}
              aideNiveau2={aide2}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => {
                if (phase === "aDerivee") return terminerEtape(soumettreReponseADerivee(etat, texte), texte);
                if (phase === "bDerivee") return terminerEtape(soumettreReponseBDerivee(etat, texte), texte);
                if (phase === "cAssemblage") return terminerEtape(soumettreReponseCAssemblage(etat, texte), texte);
                if (phase === "dAssemblage") return terminerEtape(soumettreReponseDAssemblage(etat, texte), texte);
                if (phase === "eSimplifier") return terminerEtape(soumettreReponseESimplifier(etat, texte), texte);
                if (phase === "eDerivee") return terminerEtape(soumettreReponseEDerivee(etat, texte), texte);
                return terminerEtape(soumettreReponseFDerivee(etat, texte), texte);
              }}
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
