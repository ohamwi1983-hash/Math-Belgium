// Copie 5e (6h) de `5e-4h/App5gen13.tsx` (56gen39 ← 5gen13, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { AppMixte56 } from "./commun56/AppMixte56";
import { CATALOGUE_56GEN39, DEFINITION_56GEN39_APPLI, estModelisation56, genererExercice56gen39Libre, genererModelisation56Libre, variante56gen39 } from "./generateurs56/modelisationSinusoide/mixte56";
import type { ExerciceModelisation56, Phase56 } from "./generateurs56/modelisationSinusoide/variantes56";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_TECHNIQUES, construireAvecTechnique, construireAvecTechniqueEtPhase2, genererExerciceModelisationSinusoide } from "./generateurs56/modelisationSinusoide";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import type { Phase2ChoixDev } from "./generateurs56/modelisationSinusoide";
import type { ExerciceModelisationSinusoide, TechniquePhase1 } from "../5e-4h/core5e/modelisationSinusoide.types";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";

const LABEL_TECHNIQUE: Record<TechniquePhase1, string> = {
  b1: "B1 — grande roue",
  b2: "B2 — max/min/extremum connu",
  b3: "B3 — 2 points connus",
  donnee: "f(t) donnée directement",
};
const LABEL_PHASE2: Record<Phase2ChoixDev, string> = {
  resoudre: "Résoudre",
  extremum: "Extremum",
  inequation: "Inéquation",
  aucune: "Aucune Phase 2",
};
// 5e (6h) : plus de phase 2 (résoudre, extremums, inéquation hors du chapitre) ; l'appli copiée ne sert qu'à B1 et
// B3 (B2 et « donnée » : socle d'écrans, `variantes56.ts`). Options utilisées seulement sans appli parente.
const OPTIONS_TECHNIQUE_PHASE2 = [
  { id: "b1|aucune", label: `${LABEL_TECHNIQUE.b1} (sans phase 2)` },
  { id: "b3|aucune", label: `${LABEL_TECHNIQUE.b3} (sans phase 2)` },
];
void LABEL_PHASE2;
import {
  niveauAideMaxModelisation,
  tentativesMaxModelisation,
  activerAideSuivante,
  demarrerSessionModelisationSinusoide,
  soumettreReponseAmplitude,
  soumettreReponseArgumentResoudre,
  soumettreReponseDecalage,
  soumettreReponseFonctionFinale,
  soumettreReponseIsolerSinInequation,
  soumettreReponseIsolerTExtremum,
  soumettreReponseIsolerTInequation,
  soumettreReponseIsolerTResoudre,
  soumettreReponseListerIntervalles,
  soumettreReponsePhi,
  soumettreReponsePoserExtremum,
  soumettreReponsePulsation,
  soumettreReponseResolution,
  soumettreReponseResoudreUInequation,
  soumettreReponseSolutionsExtremum,
  soumettreReponseSolutionsResoudre,
  soumettreReponseSysteme,
} from "./generateurs56/modelisationSinusoide/moteur/sessionModelisationSinusoide";
import type { EtatSessionModelisationSinusoide, PhaseModelisationSinusoide } from "../5e-4h/moteur5e/typesModelisationSinusoide";
import { ordreComplet } from "../5e-4h/moteur5e/typesModelisationSinusoide";
import type { ReponseBornes, ReponseResolution, ReponseSysteme } from "./generateurs56/modelisationSinusoide/moteur/sessionModelisationSinusoide";
import {
  diagnostiquerArgumentResoudre,
  diagnostiquerFonctionFinale,
  diagnostiquerIsolerSinInequation,
  diagnostiquerIsolerTExtremum,
  diagnostiquerIsolerTInequation,
  diagnostiquerIsolerTResoudre,
  diagnostiquerListerIntervalles,
  diagnostiquerNombreUnite,
  diagnostiquerPhiModuloDeuxPi,
  diagnostiquerPoserExtremum,
  diagnostiquerPulsation,
  diagnostiquerResolutionB3,
  diagnostiquerResoudreUInequation,
  diagnostiquerSolutionsExtremum,
  diagnostiquerSolutionsResoudre,
  diagnostiquerSysteme,
  tolerancePhiB2,
} from "./generateurs56/modelisationSinusoide/moteur/verificationModelisationSinusoide";
import type { ReponseArgumentResoudre } from "./generateurs56/modelisationSinusoide/moteur/verificationModelisationSinusoide";
import type { StatutVerification } from "../5e-4h/moteur/statutVerification";
import { EtapeArgumentResoudre } from "./generateurs56/modelisationSinusoide/composants/EtapeArgumentResoudre";
import { EtapeBornes } from "./generateurs56/modelisationSinusoide/composants/EtapeBornes";
import { EtapeChampSimpleModelisation } from "./generateurs56/modelisationSinusoide/composants/EtapeChampSimpleModelisation";
import { EtapeIsolerSinInequation } from "./generateurs56/modelisationSinusoide/composants/EtapeIsolerSinInequation";
import { EtapeLignesModelisation } from "./generateurs56/modelisationSinusoide/composants/EtapeLignesModelisation";
import { EtapeListerIntervalles } from "./generateurs56/modelisationSinusoide/composants/EtapeListerIntervalles";
import { EtapeResolution } from "./generateurs56/modelisationSinusoide/composants/EtapeResolution";
import { EtapeSysteme } from "./generateurs56/modelisationSinusoide/composants/EtapeSysteme";
import { CalculatriceScientifique } from "../5e-4h/components5e/CalculatriceScientifique";
import {
  consigneGeneralePartie1,
  consigneGeneralePartie2,
  formatTermesDonneesConstructionLatex,
  formatTermesDonneesSeuilLatex,
  formatTermesReponseAttendueModelisationSinusoide,
} from "./generateurs56/modelisationSinusoide/ui/formatModelisationSinusoide";
import { Katex } from "../5e-4h/components/Katex";
import { calculerRecapitulatifModelisationSinusoide } from "./generateurs56/modelisationSinusoide/ui/recapitulatifModelisationSinusoide";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import { EnTeteExercice } from "../5e-4h/components5e/EnTeteExercice";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeModelisationSinusoide } from "./generateurs56/modelisationSinusoide/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { DEFINITION_56GEN39_ECRAN, rendreEcranModelisation56 } from "./generateurs56/modelisationSinusoide/ecransModelisation56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

const PHASES_CHAMP_SIMPLE = new Set(["amplitude", "decalage", "pulsation", "phi", "fonctionFinale", "poserExtremum", "isolerTExtremum"]);
const PHASES_LIGNES = new Set(["isolerTResoudre", "solutionsResoudre", "solutionsExtremum"]);
const PHASES_BORNES = new Set(["resoudreUInequation", "isolerTInequation"]);

// ============================================================================
// Dispatch de diagnostic (A.1) — un statut à 3 valeurs par écran, calculé côté PRÉSENTATION
// uniquement (jamais consommé par le score/les tentatives, qui restent pilotés par le booléen
// historique `onValider` déclenche côté moteur). Réplique localement (jamais exporté depuis
// `sessionModelisationSinusoide.ts`, qui garde ses accesseurs `commeXxx` privés) le même narrowing
// que les fonctions `soumettreReponseXxx` du moteur — gardes défensives jamais atteintes en
// pratique, chaque phase n'étant accessible que depuis la séquence à laquelle elle appartient (même
// principe que `commeB1OuB2`/`commeResoudre`/etc. côté moteur).
// ============================================================================

function combinerStatuts(a: StatutVerification, b: StatutVerification): StatutVerification {
  if (a === "parse_error" || b === "parse_error") return "parse_error";
  return a === "correct" && b === "correct" ? "correct" : "not_equivalent";
}

function diagnostiquerChampSimplePhase(
  exercice: ExerciceModelisationSinusoide,
  phase: PhaseModelisationSinusoide,
  texte: string,
): StatutVerification {
  const phase1 = exercice.phase1;
  switch (phase) {
    case "amplitude":
      if (phase1.technique !== "b1" && phase1.technique !== "b2")
        throw new Error("diagnostiquerChampSimplePhase : phase 'amplitude' hors technique b1/b2");
      return diagnostiquerNombreUnite(texte, phase1.fonction.A);
    case "decalage":
      if (phase1.technique !== "b1" && phase1.technique !== "b2")
        throw new Error("diagnostiquerChampSimplePhase : phase 'decalage' hors technique b1/b2");
      return diagnostiquerNombreUnite(texte, phase1.fonction.b);
    case "pulsation":
      if (phase1.technique !== "b1" && phase1.technique !== "b2")
        throw new Error("diagnostiquerChampSimplePhase : phase 'pulsation' hors technique b1/b2");
      return diagnostiquerPulsation(texte, phase1.fonction.omega);
    case "phi":
      if (phase1.technique !== "b2") throw new Error("diagnostiquerChampSimplePhase : phase 'phi' hors technique b2");
      return diagnostiquerPhiModuloDeuxPi(texte, phase1.fonction.phi as number, tolerancePhiB2(phase1.t0));
    case "fonctionFinale":
      return diagnostiquerFonctionFinale(phase1, texte);
    case "poserExtremum": {
      const question = exercice.phase2;
      if (question === null || question.type !== "extremum")
        throw new Error("diagnostiquerChampSimplePhase : phase 'poserExtremum' hors phase2 'extremum'");
      return diagnostiquerPoserExtremum(question, texte);
    }
    case "isolerTExtremum": {
      const question = exercice.phase2;
      if (question === null || question.type !== "extremum")
        throw new Error("diagnostiquerChampSimplePhase : phase 'isolerTExtremum' hors phase2 'extremum'");
      return diagnostiquerIsolerTExtremum(question, texte, exercice.phase1.fonction.omega);
    }
    default:
      throw new Error(`diagnostiquerChampSimplePhase : phase '${phase}' inattendue`);
  }
}

function diagnostiquerSystemePhase(exercice: ExerciceModelisationSinusoide, reponse: ReponseSysteme): StatutVerification {
  const phase1 = exercice.phase1;
  if (phase1.technique !== "b3") throw new Error("diagnostiquerSystemePhase : technique hors 'b3'");
  const [gauche1, droite1] = reponse.equation1.split("=");
  const [gauche2, droite2] = reponse.equation2.split("=");
  if (gauche1 === undefined || droite1 === undefined || gauche2 === undefined || droite2 === undefined) return "parse_error";
  return combinerStatuts(
    diagnostiquerSysteme(gauche1, droite1, phase1.t1, 1, phase1.alpha1),
    diagnostiquerSysteme(gauche2, droite2, phase1.t2, 1, phase1.alpha2),
  );
}

function diagnostiquerResolutionPhase(exercice: ExerciceModelisationSinusoide, reponse: ReponseResolution): StatutVerification {
  const phase1 = exercice.phase1;
  if (phase1.technique !== "b3") throw new Error("diagnostiquerResolutionPhase : technique hors 'b3'");
  return diagnostiquerResolutionB3(reponse.omega, reponse.phi, phase1.fonction.omega, phase1.fonction.phi as number, phase1.t1, phase1.t2);
}

function diagnostiquerArgumentResoudrePhase(exercice: ExerciceModelisationSinusoide, reponse: ReponseArgumentResoudre): StatutVerification {
  const question = exercice.phase2;
  if (question === null || question.type !== "resoudre") throw new Error("diagnostiquerArgumentResoudrePhase : phase2 hors type 'resoudre'");
  return diagnostiquerArgumentResoudre(question, reponse);
}

function diagnostiquerLignesPhase(
  exercice: ExerciceModelisationSinusoide,
  phase: "isolerTResoudre" | "solutionsResoudre" | "solutionsExtremum",
  lignes: string[],
): StatutVerification {
  if (phase === "solutionsExtremum") {
    const question = exercice.phase2;
    if (question === null || question.type !== "extremum")
      throw new Error("diagnostiquerLignesPhase : phase 'solutionsExtremum' hors phase2 'extremum'");
    return diagnostiquerSolutionsExtremum(question, lignes, exercice.phase1.fonction.omega);
  }
  const question = exercice.phase2;
  if (question === null || question.type !== "resoudre") throw new Error(`diagnostiquerLignesPhase : phase '${phase}' hors phase2 'resoudre'`);
  const omega = exercice.phase1.fonction.omega;
  return phase === "isolerTResoudre" ? diagnostiquerIsolerTResoudre(question, lignes, omega) : diagnostiquerSolutionsResoudre(question, lignes, omega);
}

function diagnostiquerIsolerSinInequationPhase(exercice: ExerciceModelisationSinusoide, texte: string): StatutVerification {
  const question = exercice.phase2;
  if (question === null || question.type !== "inequation") throw new Error("diagnostiquerIsolerSinInequationPhase : phase2 hors type 'inequation'");
  return diagnostiquerIsolerSinInequation(texte, question.casSpecial, question.sens, question.m);
}

function diagnostiquerBornesPhase(
  exercice: ExerciceModelisationSinusoide,
  phase: "resoudreUInequation" | "isolerTInequation",
  reponse: ReponseBornes,
): StatutVerification {
  const question = exercice.phase2;
  if (question === null || question.type !== "inequation") throw new Error(`diagnostiquerBornesPhase : phase '${phase}' hors phase2 'inequation'`);
  return phase === "resoudreUInequation"
    ? diagnostiquerResoudreUInequation(question, reponse.inf, reponse.sup)
    : diagnostiquerIsolerTInequation(question, reponse.inf, reponse.sup, exercice.phase1.fonction.omega);
}

function diagnostiquerListerIntervallesPhase(exercice: ExerciceModelisationSinusoide, paires: [string, string][]): StatutVerification {
  const question = exercice.phase2;
  if (question === null || question.type !== "inequation") throw new Error("diagnostiquerListerIntervallesPhase : phase2 hors type 'inequation'");
  return diagnostiquerListerIntervalles(paires, question, exercice.phase1.fonction.omega);
}

function nouvelleSession(): EtatSessionModelisationSinusoide {
  return demarrerSessionModelisationSinusoide(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceModelisationSinusoide));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), le premier
 * exercice est EXACTEMENT celui de la feuille — même tirage que l'adaptateur d'export
 * (`generateurs5e/modelisationSinusoide/exportEvaluation.ts` : `CATALOGUE_TECHNIQUES`,
 * `construireAvecTechnique`, `genererExerciceModelisationSinusoide`) ; ensuite, tirages libres. */
function sessionInitiale(): EtatSessionModelisationSinusoide {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const premier = genererAvecCode(code, CATALOGUE_TECHNIQUES, genererExerciceModelisationSinusoide, (id) => construireAvecTechnique(id as TechniquePhase1));
  return demarrerSessionModelisationSinusoide(REGLAGES_DEMO, () => premier);
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionModelisationSinusoide;
  revele: boolean;
}

/** Même ternaire que `calculerRecapitulatifModelisationSinusoide` (`scoresPartiels[phase] === 0 ⟺
 * révélée`) — la séquence RÉELLE de phases dépend de la technique de Phase 1 ET du type de Phase 2
 * tirés pour cette instance (`ordreComplet(exercice)`, jusqu'à 17 phases possibles — jamais un seul
 * ordre générique, voir `moteur5e/typesModelisationSinusoide.ts`). */
function calculerSegmentsProgression(
  etat: EtatSessionModelisationSinusoide,
  aideUtiliseeParPhase: Partial<Record<PhaseModelisationSinusoide, boolean>>,
): EtatPuceProgression[] {
  return ordreComplet(etat.exerciceCourant).map((phase: PhaseModelisationSinusoide) => {
    if (phase === etat.phase) return "courante";
    const score = etat.scoresPartiels[phase];
    if (score === undefined) return "a-venir";
    if (score === 0) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

/** Formate la réponse (`reponse`/`paires`) de 4 écrans guidés à structure spécifique — un format
 * court dérivé directement de la réponse typée, même principe que les formateurs de 5gen10. */
function formatReponseSysteme(reponse: ReponseSysteme): string {
  return `${reponse.equation1} ; ${reponse.equation2}`;
}
function formatReponseResolutionPhase13(reponse: ReponseResolution): string {
  return `ω = ${reponse.omega} ; φ = ${reponse.phi}`;
}
function formatReponseArgumentResoudre(reponse: ReponseArgumentResoudre): string {
  return reponse.aucuneSolution ? "Aucune solution" : reponse.lignes.join(" ; ");
}
function formatReponseBornes(reponse: ReponseBornes): string {
  return `[${reponse.inf} ; ${reponse.sup}]`;
}
function formatReponsePaires(paires: [string, string][]): string {
  return paires.map(([a, b]) => `[${a} ; ${b}]`).join(" ∪ ");
}

export function App56gen39Ancienne({ premier, controle }: PropsAncienne<ExerciceModelisationSinusoide> = {}) {
  const [etat, setEtat] = useState<EtatSessionModelisationSinusoide>(() => (premier ? demarrerSessionModelisationSinusoide(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  /** Numéro d'exercice — fait partie de la `key` des écrans : un nouvel exercice qui recommence
   * par la même phase remonte quand même le composant (saisie remise à zéro). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionModelisationSinusoide`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice, comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Capture locale de `etat.niveauAide > 0` pour chaque phase CLOSE — le moteur remet
   * `niveauAide` à 0 à chaque transition de phase (même mécanique que 5gen10/5gen11/5gen12). */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseModelisationSinusoide, boolean>>>({});

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * RÉELLEMENT (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde
   * qu'`AppAnalyseFonction.tsx`). Réutilise `calculerRecapitulatifModelisationSinusoide` pour la
   * réponse ATTENDUE. */
  function terminerEtape(nouvelEtat: EtatSessionModelisationSinusoide, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereEtapeRevelee;
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        const recap = calculerRecapitulatifModelisationSinusoide(nouvelEtat);
        const derniere = recap[recap.length - 1];
        if (derniere) {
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
    const [technique, phase2Choix] = id.split("|") as [TechniquePhase1, Phase2ChoixDev];
    setEnAttente(null);
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEtat(demarrerSessionModelisationSinusoide(REGLAGES_DEMO, () => construireAvecTechniqueEtPhase2(technique, phase2Choix)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxModelisation(etat);
  const cleEcran = `${numeroExercice}-${etat.indexExercice}-${etat.phase}`;
  const phase = etat.phase;
  const technique = exercice.phase1.technique;
  /** Calculatrice — écrans supplémentaires au-delà de "systeme"/"argumentResoudre"/
   * "resoudreUInequation" (déjà unconditionnels ci-dessous) : B2 l'active aussi sur les 2 derniers
   * écrans de sa Phase 2 toujours "resoudre" (isolerTResoudre/solutionsResoudre) ; B3 ET "donnee"
   * l'activent sur TOUS leurs écrans, du premier au dernier, quel que soit le type de Phase 2 tiré
   * (`prompt5gen13B1B2B3.md`, étendu à "donnee" par `prompt5gen13ftDonnee3variantes.md` — "donnee"
   * n'a jamais "fonctionFinale"/"systeme"/"resolution" dans sa séquence, ces entrées de
   * `PHASES_CALC_B3` lui restent donc simplement inertes). */
  const PHASES_CALC_B3 = new Set<PhaseModelisationSinusoide>([
    "fonctionFinale",
    "isolerTResoudre",
    "solutionsResoudre",
    "poserExtremum",
    "isolerTExtremum",
    "solutionsExtremum",
    "isolerSinInequation",
    "isolerTInequation",
    "listerIntervallesInequation",
  ]);
  const PHASES_CALC_B2 = new Set<PhaseModelisationSinusoide>(["isolerTResoudre", "solutionsResoudre"]);
  const calculatriceEcranSupplementaire =
    ((technique === "b3" || technique === "donnee") && PHASES_CALC_B3.has(phase)) || (technique === "b2" && PHASES_CALC_B2.has(phase));

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeModelisationSinusoide(exercice), lettreEtape(ordreComplet(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatTermesReponseAttendueModelisationSinusoide(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Modéliser une fonction sinusoïdale en contexte</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? OPTIONS_TECHNIQUE_PHASE2} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <EnTeteExercice
            consigneGenerale={consigneGeneralePartie1(exercice)}
            blocDonnees={
              <>
                <div className="equation-box equation-box-donnees">
                  {formatTermesDonneesConstructionLatex(exercice).map((frag, i) => (
                    <Katex key={i} expression={frag} />
                  ))}
                </div>
                {formatTermesDonneesSeuilLatex(exercice).length > 0 && (
                  <>
                    {consigneGeneralePartie2(exercice) !== null && (
                      // Jamais fusionnée dans consigneGenerale (voir formatModelisationSinusoide.ts,
                      // "jamais fusionnée dans la 1re phrase") : reste un <p> séparé juste au-dessus
                      // de son propre bloc de données. Style de base réappliqué en dur pour
                      // neutraliser la règle CSS .prompt-text:not(:has(~ .prompt-text)) (le filet
                      // + gras réservés à LA question d'action de l'écran, jamais à ce 2e rappel de
                      // contexte — voir theme.css).
                      <p
                        className="prompt-text"
                        style={{ fontSize: 14, fontWeight: 400, color: "var(--color-text-muted)", paddingLeft: 0, borderLeft: "none" }}
                      >
                        {consigneGeneralePartie2(exercice)}
                      </p>
                    )}
                    <div className="equation-box equation-box-donnees">
                      {formatTermesDonneesSeuilLatex(exercice).map((frag, i) => (
                        <Katex key={i} expression={frag} />
                      ))}
                    </div>
                  </>
                )}
              </>
            }
          />
          <RecapitulatifPanel entrees={calculerRecapitulatifModelisationSinusoide(etat)} />
          <>
              {PHASES_CHAMP_SIMPLE.has(phase) && (
                <EtapeChampSimpleModelisation
                  key={cleEcran}
                  exercice={exercice}
                  phase={phase}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(texte) => {
                    switch (phase) {
                      case "amplitude":
                        return terminerEtape(soumettreReponseAmplitude(etat, texte), texte);
                      case "decalage":
                        return terminerEtape(soumettreReponseDecalage(etat, texte), texte);
                      case "pulsation":
                        return terminerEtape(soumettreReponsePulsation(etat, texte), texte);
                      case "phi":
                        return terminerEtape(soumettreReponsePhi(etat, texte), texte);
                      case "fonctionFinale":
                        return terminerEtape(soumettreReponseFonctionFinale(etat, texte), texte);
                      case "poserExtremum":
                        return terminerEtape(soumettreReponsePoserExtremum(etat, texte), texte);
                      case "isolerTExtremum":
                        return terminerEtape(soumettreReponseIsolerTExtremum(etat, texte), texte);
                      default:
                        return;
                    }
                  }}
                  diagnostiquer={(texte) => diagnostiquerChampSimplePhase(exercice, phase, texte)}
                  validation={validation}
                />
              )}

              {phase === "systeme" && (
                <EtapeSysteme
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) => terminerEtape(soumettreReponseSysteme(etat, reponse), formatReponseSysteme(reponse))}
                  diagnostiquer={(reponse) => diagnostiquerSystemePhase(exercice, reponse)}
                  validation={validation}
                />
              )}
              {phase === "systeme" && <CalculatriceScientifique />}
              {phase === "resolution" && (
                <EtapeResolution
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) => terminerEtape(soumettreReponseResolution(etat, reponse), formatReponseResolutionPhase13(reponse))}
                  diagnostiquer={(reponse) => diagnostiquerResolutionPhase(exercice, reponse)}
                  validation={validation}
                />
              )}
              {phase === "resolution" && <CalculatriceScientifique />}

              {phase === "argumentResoudre" && (
                <EtapeArgumentResoudre
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) => terminerEtape(soumettreReponseArgumentResoudre(etat, reponse), formatReponseArgumentResoudre(reponse))}
                  diagnostiquer={(reponse) => diagnostiquerArgumentResoudrePhase(exercice, reponse)}
                  validation={validation}
                />
              )}
              {phase === "argumentResoudre" && <CalculatriceScientifique />}

              {PHASES_LIGNES.has(phase) && (
                <EtapeLignesModelisation
                  key={cleEcran}
                  exercice={exercice}
                  phase={phase as "isolerTResoudre" | "solutionsResoudre" | "solutionsExtremum"}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(lignes) => {
                    switch (phase) {
                      case "isolerTResoudre":
                        return terminerEtape(soumettreReponseIsolerTResoudre(etat, lignes), lignes.join(" ; "));
                      case "solutionsResoudre":
                        return terminerEtape(soumettreReponseSolutionsResoudre(etat, lignes), lignes.join(" ; "));
                      case "solutionsExtremum":
                        return terminerEtape(soumettreReponseSolutionsExtremum(etat, lignes), lignes.join(" ; "));
                      default:
                        return;
                    }
                  }}
                  diagnostiquer={(lignes) =>
                    diagnostiquerLignesPhase(exercice, phase as "isolerTResoudre" | "solutionsResoudre" | "solutionsExtremum", lignes)
                  }
                  validation={validation}
                />
              )}

              {phase === "isolerSinInequation" && (
                <EtapeIsolerSinInequation
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(texte) => terminerEtape(soumettreReponseIsolerSinInequation(etat, texte), texte)}
                  diagnostiquer={(texte) => diagnostiquerIsolerSinInequationPhase(exercice, texte)}
                  validation={validation}
                />
              )}

              {PHASES_BORNES.has(phase) && (
                <EtapeBornes
                  key={cleEcran}
                  exercice={exercice}
                  phase={phase as "resoudreUInequation" | "isolerTInequation"}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) =>
                    terminerEtape(
                      phase === "resoudreUInequation"
                        ? soumettreReponseResoudreUInequation(etat, reponse)
                        : soumettreReponseIsolerTInequation(etat, reponse),
                      formatReponseBornes(reponse),
                    )
                  }
                  diagnostiquer={(reponse) => diagnostiquerBornesPhase(exercice, phase as "resoudreUInequation" | "isolerTInequation", reponse)}
                  validation={validation}
                />
              )}
              {phase === "resoudreUInequation" && <CalculatriceScientifique />}

              {phase === "listerIntervallesInequation" && (
                <EtapeListerIntervalles
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxModelisation(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(paires) => terminerEtape(soumettreReponseListerIntervalles(etat, paires), formatReponsePaires(paires))}
                  diagnostiquer={(paires) => diagnostiquerListerIntervallesPhase(exercice, paires)}
                  validation={validation}
                />
              )}
              {calculatriceEcranSupplementaire && <CalculatriceScientifique />}
            </>
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}

// --- 5e (6h) : appli mixte (chantier D2) ----------------------------------------------------------------------
// B1 et B3 : appli copiée de 5gen13 (sans phase 2) ; B2, « donnée » et « roue foraine » : socle d'écrans.
// `?code=` : mêmes fonctions et même catalogue que l'adaptateur papier (`exportEvaluation56.ts`).
export function App56gen39() {
  return (
    <AppMixte56<ExerciceModelisationSinusoide, ExerciceModelisation56, Phase56, string>
      catalogue={CATALOGUE_56GEN39}
      genererLibreAdaptateur={genererExercice56gen39Libre as () => ExerciceModelisationSinusoide}
      genererLibre={genererExercice56gen39Libre}
      genererVariante={variante56gen39}
      estNouvelle={estModelisation56}
      genererLibreNouvelle={genererModelisation56Libre}
      rendreAncienne={(p) => <App56gen39Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen39", titre: "Modéliser une fonction sinusoïdale en contexte", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_56GEN39_APPLI }}
      voie1={{ rendreEcran: rendreEcranModelisation56, definitionEcran: DEFINITION_56GEN39_ECRAN }}
    />
  );
}
