// Copie 6e (4h) de `6e-6h/App6gen16.tsx` (64gen8 ← 6gen16, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceDomaineDeriveeLogarithme } from "./generateurs64/domaineDeriveeLogarithme";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  demarrerSessionDomaineDeriveeLogarithme,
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
  soumettreReponseGFPrimeSurF,
  soumettreReponseGIdentifier,
  soumettreReponseGIsoler,
} from "./generateurs64/domaineDeriveeLogarithme/moteur/sessionDomaineDeriveeLogarithme";
import { phaseApres, phaseInitiale } from "./generateurs64/domaineDeriveeLogarithme/moteur/typesDomaineDeriveeLogarithme";
import type { EtatSessionDomaineDeriveeLogarithme, PhaseDomaineDeriveeLogarithme } from "./generateurs64/domaineDeriveeLogarithme/moteur/typesDomaineDeriveeLogarithme";
import type { ReponseDeuxChamps } from "./generateurs64/domaineDeriveeLogarithme/moteur/verificationDomaineDeriveeLogarithme";
import {
  diagnostiquerADerivee,
  diagnostiquerBDerivee,
  diagnostiquerCAssemblage,
  diagnostiquerCFacteurs,
  diagnostiquerDAssemblage,
  diagnostiquerDND,
  diagnostiquerEDerivee,
  diagnostiquerESimplifier,
  diagnostiquerFDerivee,
  diagnostiquerGFPrimeSurF,
  diagnostiquerGIdentifier,
  diagnostiquerGIsoler,
} from "./generateurs64/domaineDeriveeLogarithme/moteur/verificationDomaineDeriveeLogarithme";
import { EtapeChampDomaineDeriveeLog } from "./generateurs64/domaineDeriveeLogarithme/composants/EtapeChampDomaineDeriveeLog";
import { EtapeDeuxChampsDomaineDeriveeLog } from "./generateurs64/domaineDeriveeLogarithme/composants/EtapeDeuxChampsDomaineDeriveeLog";
import { EtapeDomaineDomaineDeriveeLog } from "./generateurs64/domaineDeriveeLogarithme/composants/EtapeDomaineDomaineDeriveeLog";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeDomaineDeriveeLog, phasesDomaineDeriveeLog } from "./generateurs64/domaineDeriveeLogarithme/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { Katex } from "../6e-6h/components/Katex";
import { formatEnsembleReelLatex } from "../6e-6h/ui6e/formatEnsembleReel";
import { aideNiveau1, aideNiveau2, blocDonnees, consigneEcran, consigneGenerale, etatActuel, labelsDeuxChamps, reponseAttendueLatex } from "./generateurs64/domaineDeriveeLogarithme/ui/formatDomaineDeriveeLogarithme";
import { calculerRecapitulatifDomaineDeriveeLogarithme, calculerSegmentsProgressionDomaineDeriveeLogarithme } from "./generateurs64/domaineDeriveeLogarithme/ui/recapitulatifDomaineDeriveeLogarithme";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilDomaineDeriveeLogarithme } from "../6e-6h/generateurs6e/profilsEvaluationLogarithmes";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen8", profilDomaineDeriveeLogarithme);

/** Même libellé, phase par phase, que `LIBELLE_PHASE` (`ui6e/recapitulatifDomaineDeriveeLogarithme.ts`,
 * non exporté) — répliqué ICI pour la fiche de consultation. */
const LIBELLE_PHASE: Record<PhaseDomaineDeriveeLogarithme, string> = {
  aDomaine: "Domaine",
  aDerivee: "Dérivée",
  bDomaine: "Domaine",
  bDerivee: "Dérivée",
  cDomaine: "Domaine",
  cFacteurs: "u'(x) et v'(x)",
  cAssemblage: "Dérivée assemblée",
  dDomaine: "Domaine",
  dND: "N'(x) et D'(x)",
  dAssemblage: "Dérivée assemblée",
  eDomaine: "Domaine",
  eSimplifier: "Forme simplifiée",
  eDerivee: "Dérivée",
  fDomaine: "Domaine",
  fDerivee: "Dérivée",
  gIdentifier: "u(x) et v(x)",
  gFPrimeSurF: "f'/f",
  gIsoler: "f'(x) isolée",
};

/** Séquence RÉELLEMENT traversée par la famille de l'exercice courant — même reconstruction que
 * `sequenceReelle` (`ui6e/recapitulatifDomaineDeriveeLogarithme.ts`, non exporté), répliquée ICI à
 * partir de `phaseInitiale`/`phaseApres` pour aligner l'index des segments de `ProgressionPuces`
 * sur celui de `historique`. */
function sequenceReelle(exercice: Parameters<typeof phaseInitiale>[0]): PhaseDomaineDeriveeLogarithme[] {
  const sequence: PhaseDomaineDeriveeLogarithme[] = [];
  let phase: PhaseDomaineDeriveeLogarithme | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    sequence.push(phase);
    phase = phaseApres(phase);
  }
  return sequence;
}

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionDomaineDeriveeLogarithme {
  return demarrerSessionDomaineDeriveeLogarithme(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceDomaineDeriveeLogarithme));
}

/** Exercice d'un code imprimé sur une feuille — MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/domaineDeriveeLogarithme/exportEvaluation.ts`). */
function exerciceDuCode(code: NonNullable<ReturnType<typeof lireCodeDepuisUrl>>): ReturnType<typeof genererExerciceDomaineDeriveeLogarithme> {
  return genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceDomaineDeriveeLogarithme, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]));
}

/** Première session : l'exercice du code de l'URL s'il y en a un, sinon un tirage normal. */
function sessionInitiale(): EtatSessionDomaineDeriveeLogarithme {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionDomaineDeriveeLogarithme(REGLAGES_DEMO, () => exerciceDuCode(code));
}

const PHASES_DOMAINE = new Set<PhaseDomaineDeriveeLogarithme>(["aDomaine", "bDomaine", "cDomaine", "dDomaine", "eDomaine", "fDomaine"]);
const PHASES_DEUX_CHAMPS = new Set<PhaseDomaineDeriveeLogarithme>(["cFacteurs", "dND"]);

/** Exemples de saisie — choisis HORS de l'espace des tirages (audit 6e ch. 3, point 8 : plusieurs
 * étaient la réponse exacte, jusqu'à 100 % des cas en E « puissanceSimple » et en G « xx ») :
 * coefficient 11 ou 7, base 6 ou 7, jamais produits par les familles concernées. Virgule décimale
 * proscrite (point 7) : aucun nombre décimal. */
const PLACEHOLDERS: Partial<Record<PhaseDomaineDeriveeLogarithme, string>> = {
  aDerivee: "ex : 6/((3x+11)*ln(7))",
  bDerivee: "ex : -x/((16-x^2)*ln(6))",
  cAssemblage: "ex : 11*ln(x)+(11x)*(1/x)",
  dAssemblage: "ex : ((1/x)*(11x)-ln(x)*11)/(11x)^2",
  eSimplifier: "ex : 4*ln(x)-ln(x+9)",
  eDerivee: "ex : 3/(5x)",
  fDerivee: "ex : 5/sqrt(1-(5x)^2)",
  gIdentifier: "ex : (x+7)^(2x)",
  gFPrimeSurF: "ex : 2*ln(x+7)+2x/(x+7)",
  gIsoler: "ex : (x+7)^(2x)*(2*ln(x+7)+2x/(x+7))",
};

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionDomaineDeriveeLogarithme;
  revele: boolean;
}

/** `64gen8` (6e (4h), « Fonctions exponentielles et logarithmes ») : copie séparée de 6gen16 — « Domaine et dérivée de fonctions logarithmes » : familles A à E, F (arcsin, hyperboliques) et G (dérivation logarithmique) retirées (ex. 25, 26 du manuel 4h) ; catalogue réduit dans
 * `generateurs64/…/index.ts`, écrans, aides, corrigé et papier d'origine. */
export function App64gen8() {
  const [etat, setEtat] = useState<EtatSessionDomaineDeriveeLogarithme>(sessionInitiale);
  /** Compteur d'exercices — entre dans la `key` de chaque écran (audit 6e ch. 3, point 3 : la saisie
   * survivait à « Générer » quand la phase restait la même). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionDomaineDeriveeLogarithme`, jamais dans le moteur. Remis à vide
   * à chaque nouvel exercice (mêmes endroits que `enAttente`). Contrairement à d'autres
   * générateurs 6e, l'aide PAR PHASE DÉJÀ CLOSE n'a pas besoin d'être trackée ici séparément : elle
   * est déjà persistée côté moteur (`detailsPartiels[phase].niveauAide`, voir
   * `DetailPhaseDomaineDeriveeLogarithme`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function terminerEtape(nouvelEtat: EtatSessionDomaineDeriveeLogarithme, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // La phase qui vient PRÉCISÉMENT de se fermer est `etat.phase` (pas `nouvelEtat.phase`) — son
      // détail vit soit dans `detailsPartiels` (écran intermédiaire), soit dans le `resultats` qui
      // vient d'être poussé (dernier écran de l'exercice), même principe que `App6gen7.tsx`.
      const exerciceVientDeFinir = nouvelEtat.resultats.length > etat.resultats.length;
      const detail = exerciceVientDeFinir
        ? nouvelEtat.resultats[nouvelEtat.resultats.length - 1].details[etat.phase]
        : nouvelEtat.detailsPartiels[etat.phase];
      const revele = detail?.revele ?? false;
      // `votreReponse` : UNIQUEMENT poussée dans l'historique dans cette branche de transition
      // RÉELLE — jamais à chaque clic sur "Valider".
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? reponseAttenduePhase() : undefined,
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
      setNumeroExercice((n) => n + 1);
      setHistorique([]);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionDomaineDeriveeLogarithme(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const consigneG = consigneGenerale(exercice);
  const donnees = blocDonnees(exercice);
  const etatAct = etatActuel(exercice, phase);
  const consigne = consigneEcran(exercice, phase);
  const labels = labelsDeuxChamps(exercice);
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const niveauAide = etat.niveauAide;
  const aide1 = aideNiveau1(exercice, phase);
  const aide2 = aideNiveau2(exercice, phase);

  function diagnostiquerChampUnique(texte: string) {
    switch (phase) {
      case "aDerivee":
        return exercice.famille === "A" ? diagnostiquerADerivee(exercice, texte) : "parse_error";
      case "bDerivee":
        return exercice.famille === "B" ? diagnostiquerBDerivee(exercice, texte) : "parse_error";
      case "cAssemblage":
        return exercice.famille === "C" ? diagnostiquerCAssemblage(exercice, texte) : "parse_error";
      case "dAssemblage":
        return exercice.famille === "D" ? diagnostiquerDAssemblage(exercice, texte) : "parse_error";
      case "eSimplifier":
        return exercice.famille === "E" ? diagnostiquerESimplifier(exercice, texte) : "parse_error";
      case "eDerivee":
        return exercice.famille === "E" ? diagnostiquerEDerivee(exercice, texte) : "parse_error";
      case "fDerivee":
        return exercice.famille === "F" ? diagnostiquerFDerivee(exercice, texte) : "parse_error";
      case "gIdentifier":
        return exercice.famille === "G" ? diagnostiquerGIdentifier(exercice, texte) : "parse_error";
      case "gFPrimeSurF":
        return exercice.famille === "G" ? diagnostiquerGFPrimeSurF(exercice, texte) : "parse_error";
      case "gIsoler":
        return exercice.famille === "G" ? diagnostiquerGIsoler(exercice, texte) : "parse_error";
      default:
        return "parse_error" as const;
    }
  }

  function diagnostiquerDeuxChamps(reponse: ReponseDeuxChamps) {
    if (phase === "cFacteurs" && exercice.famille === "C") return diagnostiquerCFacteurs(exercice, reponse);
    if (phase === "dND" && exercice.famille === "D") return diagnostiquerDND(exercice, reponse);
    return "parse_error" as const;
  }

  function onValiderChampUnique(texte: string) {
    if (phase === "aDerivee") return terminerEtape(soumettreReponseADerivee(etat, texte), texte);
    if (phase === "bDerivee") return terminerEtape(soumettreReponseBDerivee(etat, texte), texte);
    if (phase === "cAssemblage") return terminerEtape(soumettreReponseCAssemblage(etat, texte), texte);
    if (phase === "dAssemblage") return terminerEtape(soumettreReponseDAssemblage(etat, texte), texte);
    if (phase === "eSimplifier") return terminerEtape(soumettreReponseESimplifier(etat, texte), texte);
    if (phase === "eDerivee") return terminerEtape(soumettreReponseEDerivee(etat, texte), texte);
    if (phase === "fDerivee") return terminerEtape(soumettreReponseFDerivee(etat, texte), texte);
    if (phase === "gIdentifier") return terminerEtape(soumettreReponseGIdentifier(etat, texte), texte);
    if (phase === "gFPrimeSurF") return terminerEtape(soumettreReponseGFPrimeSurF(etat, texte), texte);
    return terminerEtape(soumettreReponseGIsoler(etat, texte), texte);
  }

  // Réponse attendue EXACTE de l'écran, en LaTeX (audit 6e ch. 3, point 6 : c'était une phrase
  // générique du type « Dérivée calculée directement... ») — même source que le corrigé exporté.
  const reponseAttenduePhase = () => {
    if (PHASES_DOMAINE.has(phase) && exercice.famille !== "G") return <Katex expression={formatEnsembleReelLatex(exercice.domaine)} />;
    const reponse = reponseAttendueLatex(exercice, phase);
    return reponse === null ? null : <Katex expression={reponse} />;
  };

  // Corrigé détaillé « comme au tableau » de l'étape (mêmes lignes que le papier, `corrigeDetaille.ts`),
  // affiché sous la réponse attendue quand elle est révélée.
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeDomaineDeriveeLog(exercice), lettreEtape(phasesDomaineDeriveeLog(exercice).indexOf(phase)))} />;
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

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionDomaineDeriveeLogarithme`
  // avec `detailsPartiels[phase].niveauAide`, déjà persisté côté moteur (jamais recalculé ici).
  const sequence = sequenceReelle(exercice);
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionDomaineDeriveeLogarithme(etat).map((segment, index) => {
    if (segment !== "correcte") return segment;
    const detail = etat.detailsPartiels[sequence[index]];
    return detail && detail.niveauAide > 0 ? "aide" : segment;
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Domaine et dérivée de fonctions logarithmes</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifDomaineDeriveeLogarithme(etat)} />
        {PHASES_DOMAINE.has(phase) && (
          <EtapeDomaineDomaineDeriveeLog
            key={`${numeroExercice}-${phase}`}
            consigneGenerale={consigneG}
            blocDonnees={donnees}
            consigneEcran={consigne}
            aideNiveau1={aide1}
            aideNiveau2={aide2}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={niveauAide}
            niveauAideMax={NIVEAU_AIDE_MAX}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(reponse) => terminerEtape(soumettreReponseDomaine(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)}
            validation={validation}
          />
        )}

        {PHASES_DEUX_CHAMPS.has(phase) && (
          <EtapeDeuxChampsDomaineDeriveeLog
            key={`${numeroExercice}-${phase}`}
            consigneGenerale={consigneG}
            blocDonnees={donnees}
            etatActuel={etatAct}
            consigneEcran={consigne}
            labelA={labels.a}
            labelB={labels.b}
            aideNiveau1={aide1}
            aideNiveau2={aide2}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={niveauAide}
            niveauAideMax={NIVEAU_AIDE_MAX}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(reponse) =>
              terminerEtape(
                phase === "cFacteurs" ? soumettreReponseCFacteurs(etat, reponse) : soumettreReponseDND(etat, reponse),
                `${labels.a} = ${reponse.a} ; ${labels.b} = ${reponse.b}`,
              )
            }
            diagnostiquer={diagnostiquerDeuxChamps}
            validation={validation}
          />
        )}

        {!PHASES_DOMAINE.has(phase) && !PHASES_DEUX_CHAMPS.has(phase) && (
          <EtapeChampDomaineDeriveeLog
            key={`${numeroExercice}-${phase}`}
            consigneGenerale={consigneG}
            blocDonnees={donnees}
            etatActuel={etatAct}
            consigneEcran={consigne}
            placeholder={PLACEHOLDERS[phase] ?? ""}
            aideNiveau1={aide1}
            aideNiveau2={aide2}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={niveauAide}
            niveauAideMax={NIVEAU_AIDE_MAX}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={onValiderChampUnique}
            diagnostiquer={diagnostiquerChampUnique}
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
