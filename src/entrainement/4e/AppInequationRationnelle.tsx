import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import type { Categorie, Exercice } from "./core/generateur.types";
import type {
  ExerciceInequationRationnelleFacteurCommun,
  GrilleQuotient,
  GrilleQuotientCubique,
  GrilleQuotientNiveau3,
  GrilleQuotientNiveau4,
  GrilleQuotientSansFacteurCommun,
  ReglagesInequationRationnelle,
} from "./core/inequationRationnelle.types";
import type { PolynomeLineaire } from "./core/simplification.types";
import type { SolutionEnsembleProduit } from "./core/signesProduit.types";
import type { ReglagesSession } from "./core/session.types";
import {
  activerAideCe,
  activerAideChamp1,
  activerAideChamp2,
  activerAideCombiner,
  activerAideDenomChamp1,
  activerAideDenomFactorisation,
  activerAideDenomReduction,
  activerAideFactorisation,
  activerAideIntervalleQuotient,
  activerAideIsoler,
  activerAideMiseEnEvidence,
  activerAideReduction,
  activerAideSimplifierDenomChamp1,
  activerAideSimplifierDenomChamp2,
  activerAideSimplifierDenomFactorisation,
  activerAideSimplifierDenomReduction,
  activerAideSimplifierFraction,
  activerAideSimplifierNumChamp1,
  activerAideSimplifierNumChamp2,
  activerAideSimplifierNumFactorisation,
  activerAideSimplifierNumReduction,
  demarrerSessionInequationRationnelle,
  soumettreChoixSimplifierDenomCategorie,
  soumettreChoixSimplifierNumCategorie,
  soumettreReponseCE,
  soumettreReponseCEListe,
  soumettreReponseChamp1,
  soumettreReponseChamp2,
  soumettreReponseCombiner,
  soumettreReponseDenomChamp1,
  soumettreReponseDenomFactorisation,
  soumettreReponseDenomReconnaissance,
  soumettreReponseDenomReduction,
  soumettreReponseFactorisation,
  soumettreReponseGrille,
  soumettreReponseGrilleCubique,
  soumettreReponseGrilleNiveau3,
  soumettreReponseGrilleNiveau4,
  soumettreReponseIntervalle,
  soumettreReponseIsoler,
  soumettreReponseMiseEnEvidence,
  soumettreReponseRacineNumerateur,
  soumettreReponseReconnaissance,
  soumettreReponseReduction,
  soumettreReponseSimplifierDenomChamp1,
  soumettreReponseSimplifierDenomChamp2,
  soumettreReponseSimplifierDenomFactorisation,
  soumettreReponseSimplifierDenomReduction,
  soumettreReponseSimplifierFraction,
  soumettreReponseSimplifierNumChamp1,
  soumettreReponseSimplifierNumChamp2,
  soumettreReponseSimplifierNumFactorisation,
  soumettreReponseSimplifierNumReduction,
} from "./moteur/sessionInequationRationnelle";
import type { EtatSessionInequationRationnelle, PhaseInequationRationnelle } from "./moteur/sessionInequationRationnelle";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, creerGenerateurInequationRationnelle, type VarianteInequationRationnelleId } from "./generateurs/inequationRationnelle";
import { SelecteurVarianteDev } from "./components/SelecteurVarianteDev";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { diagnostiquerChampPrincipal, diagnostiquerFactorisationCasGeneral } from "./moteur/verification";
import {
  diagnostiquerMiseEnEvidenceFraction,
  diagnostiquerReductionCoefficients,
  diagnostiquerSimplification,
} from "./moteur/verificationSimplification";
import { diagnostiquerMiseEnEvidenceCubique } from "./moteur/expressionAlgebrique";
import {
  diagnostiquerCombiner,
  diagnostiquerCombinerQuadratique,
  diagnostiquerIsolementDenominateurCarre,
  diagnostiquerIsolementRationnelle,
  diagnostiquerIsolementRationnelleNiveau3,
  diagnostiquerIsolementRationnelleNiveau4,
  diagnostiquerIsolementSansFacteurCommun,
} from "./moteur/verificationInequationRationnelle";
import { EtapeCEDirecte } from "./components/EtapeCEDirecte";
import { EtapeIsolement } from "./components/EtapeIsolement";
import { EnTeteExercice } from "./components/EnTeteExercice";
import { EtapeRacinesFlexibles } from "./components/EtapeRacinesFlexibles";
import { EtapeReconnaissance } from "./components/EtapeReconnaissance";
import { EtapeChamp1 } from "./components/EtapeChamp1";
import { EtapeReductionCoefficients } from "./components/EtapeReductionCoefficients";
import { EtapeSimplification } from "./components/EtapeSimplification";
import { EtapeGrilleQuotient } from "./components/EtapeGrilleQuotient";
import { EtapeGrilleQuotientNiveau3 } from "./components/EtapeGrilleQuotientNiveau3";
import { EtapeGrilleQuotientNiveau4 } from "./components/EtapeGrilleQuotientNiveau4";
import { EtapeGrilleQuotientDenominateurCarre } from "./components/EtapeGrilleQuotientDenominateurCarre";
import { EtapeGrilleQuotientFacteurCommun } from "./components/EtapeGrilleQuotientFacteurCommun";
import { EtapeGrilleQuotientSansFacteurCommun } from "./components/EtapeGrilleQuotientSansFacteurCommun";
import { EtapeGrilleQuotientCubique } from "./components/EtapeGrilleQuotientCubique";
import { EtapeIntervalleQuotient } from "./components/EtapeIntervalleQuotient";
import { Katex } from "./components/Katex";
import { calculerRecapitulatifInequationRationnelle } from "./ui/recapitulatifInequationRationnelle";
import { numerateurCombineEstFactorise } from "./ui/etatActuelInequationRationnelle";
import {
  formatEnonceCombineDenominateurCarreLatex,
  formatEnonceCombineNiveau3Latex,
  formatEnonceCombineNiveau4Latex,
  formatEnonceCombineSansFacteurCommunLatex,
  formatEnonceCubiqueLatex,
  formatEnonceFacteurCommunLatex,
  formatEnonceInequationRationnelleLatex,
  formatEnonceOriginalComplet,
  formatEnonceOriginalDenominateurCarreLatex,
  formatEnonceOriginalNiveau2Latex,
  formatEnonceOriginalNiveau3Latex,
  formatEnonceOriginalNiveau4Latex,
  formatEnonceOriginalSansFacteurCommunLatex,
  formatExpressionIsoleeDenominateurCarreLatex,
  formatExpressionIsoleeLatex,
  formatExpressionIsoleeNiveau3Latex,
  formatExpressionIsoleeNiveau4Latex,
  formatExpressionIsoleeSansFacteurCommunLatex,
} from "./ui/formatInequationRationnelle";
import { formatEquationDenominateur, formatEquationNumerateur, formatFractionSimplifiee, formatPolynome } from "./ui/formatSimplification";
import { formatLineaireDeveloppeExact } from "./ui/formatInequationRationnelle";
import { formatFormeFactoriseeDepuisRacines, formatMembreGauche } from "./ui/formatEquation";
import { formatSolutionEnsembleProduitLatex } from "./ui/formatSolutionEnsembleProduit";
import { libelleCategorie } from "./ui/categorieLabels";
import { enonceSimplifie, facteurCommun, necessiteSimplification } from "./moteur/simplificationEquation";
import { ProgressionPuces } from "../components/ProgressionPuces";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeInequationRationnelle, lettrePhaseInequationRationnelle } from "./generateurs/inequationRationnelle/corrigeDetaille";
import { ecranClos, entreeAjoutee, nombreSaisi, saisieEnLatex, segmentsDepuisHistorique, valeurRecap, type EcranClos } from "./ui/historiqueProgression";
import { TENTATIVES_CHOIX_FERME } from "./moteur/sessionInequationRationnelle";
import { aideTexteIntervalleProduit, aidesCE, aidesChamp1Categorie, aidesFactorisationApresDelta, aidesGrilleSignes, aidesIsolement, aidesMethodeFacteur, aidesRacinesFacteur, aidesReduction, aidesSimplificationFraction, messageDelta, messageIntervalleProduit, valeursInterditesQuotient } from "./ui/aidesSecondDegre";
import { CourbeSignes } from "./components/CourbeSignes";
import { valeurQuotientEtudie } from "./generateurs/inequationRationnelle/corrigeDetaille";

/** `fraction.denominateur`/`.numerateur` sont toujours des P2 pour le type "P2/P2" (seul type utilisé par facteurCommun). */
function estPolynomeLineaire(poly: Exercice | PolynomeLineaire): poly is PolynomeLineaire {
  return "k" in poly;
}
function denominateurFacteurCommun(exercice: ExerciceInequationRationnelleFacteurCommun): Exercice {
  const d = exercice.fraction.denominateur;
  if (estPolynomeLineaire(d)) throw new Error("denominateurFacteurCommun : attendu un P2");
  return d;
}
function numerateurFacteurCommun(exercice: ExerciceInequationRationnelleFacteurCommun): Exercice {
  const n = exercice.fraction.numerateur;
  if (estPolynomeLineaire(n)) throw new Error("numerateurFacteurCommun : attendu un P2");
  return n;
}

/** "k(...)" — mise en évidence confirmée pour un P2 de la variante facteurCommun (D ou N), jamais
 * divisée par k (voir moteur/verificationSimplification.ts) — même formule que
 * `ui/recapitulatifInequationRationnelle.ts::formatMiseEnEvidence`, dupliquée ici car cette
 * fonction n'est pas exportée. */
function formatMiseEnEvidenceLatex(poly: Exercice): string {
  return `${facteurCommun(poly.enonce)}(${formatMembreGauche(enonceSimplifie(poly.enonce))})`;
}

/** Racines triées, dédoublonnées si racine double (Δ=0) — jamais "6 ; 6" — même formule que
 * `ui/recapitulatifInequationRationnelle.ts::formatRacinesTriees`, dupliquée ici car cette
 * fonction n'est pas exportée (bug trouvé lors du balayage sitewide suite à l'audit du
 * chapitre 2 : les 4 occurrences de `reponseAttenduePhase` ci-dessous triaient déjà par ordre
 * croissant mais ne dédoublonnaient jamais). */
function formatRacinesTriees(racines: readonly [number, number]): string {
  const triees = [...racines].sort((a, b) => a - b);
  return triees[0] === triees[1] ? String(triees[0]) : triees.join(" ; ");
}

/** "Δ = ..." ou forme factorisée (KaTeX) pour un P2 dont le champ1 vient d'être confirmé — même
 * disjonction que `ui/recapitulatifInequationRationnelle.ts::entreeChamp1`, réutilisée pour TOUTES
 * les occurrences de ce motif dans `reponseAttenduePhase` (bug corrigé : plusieurs d'entre elles
 * renvoyaient `null` sans jamais afficher la réponse attendue, voir en-tête de fonction). */
function reponseChamp1Node(p2: Exercice, suffixe: string): ReactNode {
  return (
    <>
      Réponse attendue ({suffixe}) :{" "}
      {p2.categorie === "cas_general" ? `Δ = ${p2.solution.delta}` : <Katex expression={`${p2.solution.formeFactorisee} = 0`} />}
    </>
  );
}

const CONSIGNE_GENERALE = "Résous cette inéquation rationnelle.";

const REGLAGES_DEMO: ReglagesSession = {
  nombreExercices: 1,
  tentativesMax: 3,
  affichageReponseApresEchec: true,
  affichageExplication: true,
};

const REGLAGES_NIVEAU: ReglagesInequationRationnelle = {
  niveauxActifs: ["niveau1", "niveau2", "niveau3", "niveau4", "denominateurCarre", "facteurCommun", "sansFacteurCommun", "cubique"],
  repartition: "equilibre",
};

function nouvelleSession(): EtatSessionInequationRationnelle {
  return demarrerSessionInequationRationnelle(REGLAGES_DEMO, sansCasParticulier(undefined, creerGenerateurInequationRationnelle(REGLAGES_NIVEAU)));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), le premier
 * exercice est cette instance — tirée avec la MÊME fabrique (mêmes réglages que
 * `REGLAGES_PAR_DEFAUT` de `generateurs/inequationRationnelle/exportEvaluation.ts`) et le MÊME
 * catalogue que l'adaptateur d'export ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionInequationRationnelle {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionInequationRationnelle(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, creerGenerateurInequationRationnelle(REGLAGES_NIVEAU), (id) => construireAvecVarianteId(id as VarianteInequationRationnelleId)),
  );
}

/**
 * Sous-séquence "reduction?→reconnaissance→champ1→champ2→factorisation?" du mécanisme
 * "méthode la plus rapide" embarqué sur un P2 donné — identique pour `exercice.numerateur`
 * (niveaux 3-4, denominateurCarre, sansFacteurCommun, cubique). `reduction` n'est incluse que si
 * elle a réellement lieu : soit déjà close (`scoreReductionDejaFixe !== null`), soit encore à
 * venir sur des coefficients pas encore réduits (`necessiteSimplification`) — cette disjonction
 * reste valable après coup car une fois la réduction close, `poly` est déjà réduit (coefficients
 * premiers entre eux) et `necessiteSimplification` y répondrait alors toujours non. `factorisation`
 * n'existe que si `poly.categorie === "cas_general"` (jamais affecté par la réduction).
 */
function sequenceReductionP2(scoreReductionDejaFixe: number | null, poly: Exercice): PhaseInequationRationnelle[] {
  const reductionApplicable = scoreReductionDejaFixe !== null || necessiteSimplification(poly);
  return [
    ...(reductionApplicable ? (["reduction"] as PhaseInequationRationnelle[]) : []),
    "reconnaissance",
    "champ1",
    "champ2",
    ...(poly.categorie === "cas_general" ? (["factorisation"] as PhaseInequationRationnelle[]) : []),
  ];
}

/** Même principe que `sequenceReductionP2`, pour `exercice.denominateur` (sansFacteurCommun
 * uniquement) — pas de "denomChamp2" : les racines de D sont fournies plus tard par "ce" elle-même. */
function sequenceDenomSansFacteurCommun(scoreDenomReductionDejaFixe: number | null, poly: Exercice): PhaseInequationRationnelle[] {
  const reductionApplicable = scoreDenomReductionDejaFixe !== null || necessiteSimplification(poly);
  return [
    ...(reductionApplicable ? (["denomReduction"] as PhaseInequationRationnelle[]) : []),
    "denomReconnaissance",
    "denomChamp1",
    ...(poly.categorie === "cas_general" ? (["denomFactorisation"] as PhaseInequationRationnelle[]) : []),
  ];
}

/** Même principe, pour D (`fraction.denominateur`, facteurCommun uniquement) — a bien son propre "champ2". */
function sequenceSimplifierDenom(scoreDejaFixe: number | null, poly: Exercice): PhaseInequationRationnelle[] {
  const reductionApplicable = scoreDejaFixe !== null || necessiteSimplification(poly);
  return [
    ...(reductionApplicable ? (["simplifierDenomReduction"] as PhaseInequationRationnelle[]) : []),
    "simplifierDenomReconnaissance",
    "simplifierDenomChamp1",
    "simplifierDenomChamp2",
    ...(poly.categorie === "cas_general" ? (["simplifierDenomFactorisation"] as PhaseInequationRationnelle[]) : []),
  ];
}

/** Même principe, pour N (`fraction.numerateur`, facteurCommun uniquement). */
function sequenceSimplifierNum(scoreDejaFixe: number | null, poly: Exercice): PhaseInequationRationnelle[] {
  const reductionApplicable = scoreDejaFixe !== null || necessiteSimplification(poly);
  return [
    ...(reductionApplicable ? (["simplifierNumReduction"] as PhaseInequationRationnelle[]) : []),
    "simplifierNumReconnaissance",
    "simplifierNumChamp1",
    "simplifierNumChamp2",
    ...(poly.categorie === "cas_general" ? (["simplifierNumFactorisation"] as PhaseInequationRationnelle[]) : []),
  ];
}

/**
 * Séquence RÉELLE des phases pour l'exercice courant, dans l'ordre où elles se déroulent — jamais
 * une liste statique indépendante du niveau (contrairement à AppAnalyseFonction.tsx) : chaque
 * niveau a sa propre séquence (voir le commentaire de tête de sessionInequationRationnelle.ts et
 * chaque fonction `soumettreReponseXxx` pour la transition exacte vers la phase suivante), avec des
 * étapes "reduction"/"denomReduction"/"simplifier*Reduction" et "factorisation"/"denomFactorisation"/
 * "simplifier*Factorisation" optionnelles selon l'exercice réellement généré.
 */
function ordrePhases(etat: EtatSessionInequationRationnelle): PhaseInequationRationnelle[] {
  const exercice = etat.exerciceCourant;

  if (exercice.niveau === "niveau1") {
    return ["ce", "racineNumerateur", "grille", "intervalle"];
  }
  if (exercice.niveau === "niveau2") {
    return ["isoler", "combiner", "ce", "racineNumerateur", "grille", "intervalle"];
  }
  if (exercice.niveau === "cubique") {
    return ["ce", "miseEnEvidence", ...sequenceReductionP2(etat.scoreReductionExercice, exercice.numerateur), "grille", "intervalle"];
  }
  if (exercice.niveau === "facteurCommun") {
    const D = denominateurFacteurCommun(exercice);
    const N = numerateurFacteurCommun(exercice);
    return [
      "ce",
      ...sequenceSimplifierDenom(etat.scoreSimplifierDenomReductionExercice, D),
      ...sequenceSimplifierNum(etat.scoreSimplifierNumReductionExercice, N),
      "simplifierFraction",
      "grille",
      "intervalle",
    ];
  }
  if (exercice.niveau === "sansFacteurCommun") {
    return [
      "isoler",
      "combiner",
      ...sequenceDenomSansFacteurCommun(etat.scoreDenomReductionExercice, exercice.denominateur),
      "ce",
      ...sequenceReductionP2(etat.scoreReductionExercice, exercice.numerateur),
      "grille",
      "intervalle",
    ];
  }
  // niveau3, niveau4, denominateurCarre
  return ["isoler", "combiner", "ce", ...sequenceReductionP2(etat.scoreReductionExercice, exercice.numerateur), "grille", "intervalle"];
}

/** Lit le flag `aideXxxUtilisee` correspondant à `phase`, jamais recalculé — les phases "QCM"
 * (denomReconnaissance/racineNumerateur/reconnaissance/simplifierDenomReconnaissance/
 * simplifierNumReconnaissance) et "grille" n'ont aucun bouton Aide dédié, toujours `false`.
 * "intervalle" a bien `aideUtilisee`, mais c'est la dernière phase (toujours "courante" tant que
 * l'exercice n'est pas clos) : jamais lue depuis `calculerSegmentsProgression`. Ces flags sont
 * remis à `false` seulement à l'exercice suivant (jamais entre deux phases du même exercice),
 * donc toujours lisibles tels quels depuis une phase ultérieure. */
function aideUtiliseePhase(etat: EtatSessionInequationRationnelle, phase: PhaseInequationRationnelle): boolean {
  switch (phase) {
    case "isoler":
      return etat.aideIsolerUtilisee;
    case "combiner":
      return etat.aideCombinerUtilisee;
    case "denomReduction":
      return etat.aideDenomReductionUtilisee;
    case "denomChamp1":
      return etat.aideDenomChamp1Utilisee;
    case "denomFactorisation":
      return etat.aideDenomFactorisationUtilisee;
    case "ce":
      return etat.aideCeUtilisee;
    case "miseEnEvidence":
      return etat.aideMiseEnEvidenceUtilisee;
    case "reduction":
      return etat.aideReductionUtilisee;
    case "champ1":
      return etat.aideChamp1Utilisee;
    case "champ2":
      return etat.aideChamp2Utilisee;
    case "factorisation":
      return etat.aideFactorisationUtilisee;
    case "simplifierDenomReduction":
      return etat.aideSimplifierDenomReductionUtilisee;
    case "simplifierDenomChamp1":
      return etat.aideSimplifierDenomChamp1Utilisee;
    case "simplifierDenomChamp2":
      return etat.aideSimplifierDenomChamp2Utilisee;
    case "simplifierDenomFactorisation":
      return etat.aideSimplifierDenomFactorisationUtilisee;
    case "simplifierNumReduction":
      return etat.aideSimplifierNumReductionUtilisee;
    case "simplifierNumChamp1":
      return etat.aideSimplifierNumChamp1Utilisee;
    case "simplifierNumChamp2":
      return etat.aideSimplifierNumChamp2Utilisee;
    case "simplifierNumFactorisation":
      return etat.aideSimplifierNumFactorisationUtilisee;
    case "simplifierFraction":
      return etat.aideSimplifierFractionUtilisee;
    default:
      return false;
  }
}

/** Titre court d'une phase (fiche de consultation en lecture seule) — vocabulaire déjà utilisé
 * ailleurs dans ce fichier (`reponseAttenduePhase`) pour la même phase, jamais un second
 * vocabulaire. "intervalle" n'est jamais affiché via `ajouterHistorique` (dernière phase, voir son
 * commentaire), listé ici seulement pour l'exhaustivité du type. */
const TITRES_PHASE: Record<PhaseInequationRationnelle, string> = {
  isoler: "Isolement",
  combiner: "Combinaison (numérateur)",
  denomReduction: "Réduction (dénominateur)",
  denomReconnaissance: "Méthode (dénominateur)",
  denomChamp1: "Réponse (dénominateur)",
  denomFactorisation: "Forme factorisée (dénominateur)",
  ce: "Condition(s) d'existence (CE)",
  miseEnEvidence: "Mise en évidence",
  racineNumerateur: "Racine du numérateur",
  reduction: "Réduction (numérateur combiné)",
  reconnaissance: "Méthode (numérateur combiné)",
  champ1: "Réponse (numérateur combiné)",
  champ2: "Racines (numérateur combiné)",
  factorisation: "Forme factorisée (numérateur combiné)",
  simplifierDenomReduction: "Réduction (dénominateur à simplifier)",
  simplifierDenomReconnaissance: "Méthode (dénominateur à simplifier)",
  simplifierDenomChamp1: "Réponse (dénominateur à simplifier)",
  simplifierDenomChamp2: "Racines (dénominateur à simplifier)",
  simplifierDenomFactorisation: "Forme factorisée (dénominateur à simplifier)",
  simplifierNumReduction: "Réduction (numérateur à simplifier)",
  simplifierNumReconnaissance: "Méthode (numérateur à simplifier)",
  simplifierNumChamp1: "Réponse (numérateur à simplifier)",
  simplifierNumChamp2: "Racines (numérateur à simplifier)",
  simplifierNumFactorisation: "Forme factorisée (numérateur à simplifier)",
  simplifierFraction: "Fraction simplifiée",
  grille: "Tableau de signes du quotient",
  intervalle: "Solution",
};

/** Formate un couple `[number, number]` saisi (CE ou racines) — dédoublonne et ignore `NaN`
 * ("Pas de..."), même principe que `AppEquationRationnelle.tsx`. */
function formatCoupleSaisi(valeurs: [number, number], prefixe: string, libellePasDe: string): string {
  const uniques = Array.from(new Set(valeurs.filter((v) => !Number.isNaN(v))));
  return uniques.length === 0 ? libellePasDe : uniques.map((v) => `${prefixe} ${nombreSaisi(v)}`).join(" et ");
}

/** Saisie de `EtapeCEDirecte` telle que rappelée dans la fiche de consultation — "aucune" (bouton
 * « Pas de CE ») n'est pas une valeur : jamais « x ≠ aucune » (audit du chapitre 4). */
function formatCESaisie(reponse: string): string {
  return reponse === "aucune" ? "Pas de CE" : `x ≠ ${reponse.replace("-", "−").replace(".", ",")}`;
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionInequationRationnelle;
  revele: boolean;
}

/**
 * Signal `revele` de la phase qui vient JUSTE de se terminer (`etat.phase`, avant la transition).
 * Chaque phase lit un booléen `xxxRevele` dédié sur `nouvelEtat` (point A du balayage générique,
 * 2025-10 : les derniers champs qui n'en avaient pas — "denomReduction", "reduction", et le groupe
 * "simplifierXxx*" — en ont désormais un, plutôt que l'ancienne heuristique `scoreXxx === 0`,
 * moins explicite). "intervalle" clôture TOUJOURS l'exercice : son
 * booléen `intervalleRevele` (un vrai booléen, pas un score) n'existe que sur le dernier
 * `resultats[...]` de `nouvelEtat`, jamais sur un champ top-level. */
function releveRevelePhase(etat: EtatSessionInequationRationnelle, nouvelEtat: EtatSessionInequationRationnelle): boolean {
  switch (etat.phase) {
    case "isoler":
      return nouvelEtat.isolerRevele;
    case "combiner":
      return nouvelEtat.combinerRevele;
    case "ce":
      return nouvelEtat.ceRevele;
    case "racineNumerateur":
      return nouvelEtat.racineNumerateurRevele;
    case "denomReduction":
      return nouvelEtat.denomReductionRevele;
    case "denomReconnaissance":
      return nouvelEtat.denomReconnaissanceRevele;
    case "denomChamp1":
      return nouvelEtat.denomChamp1Revele;
    case "denomFactorisation":
      return nouvelEtat.denomFactorisationRevele;
    case "miseEnEvidence":
      return nouvelEtat.miseEnEvidenceRevele;
    case "reduction":
      return nouvelEtat.reductionRevele;
    case "reconnaissance":
      return nouvelEtat.reconnaissanceRevele;
    case "champ1":
      return nouvelEtat.champ1Revele;
    case "champ2":
      return nouvelEtat.champ2Revele;
    case "factorisation":
      return nouvelEtat.factorisationRevele;
    case "simplifierDenomReduction":
      return nouvelEtat.simplifierDenomReductionRevele;
    case "simplifierDenomReconnaissance":
      return nouvelEtat.simplifierDenomCategorieRevelee;
    case "simplifierDenomChamp1":
      return nouvelEtat.simplifierDenomChamp1Revele;
    case "simplifierDenomChamp2":
      return nouvelEtat.simplifierDenomChamp2Revele;
    case "simplifierDenomFactorisation":
      return nouvelEtat.simplifierDenomFactorisationRevele;
    case "simplifierNumReduction":
      return nouvelEtat.simplifierNumReductionRevele;
    case "simplifierNumReconnaissance":
      return nouvelEtat.simplifierNumCategorieRevelee;
    case "simplifierNumChamp1":
      return nouvelEtat.simplifierNumChamp1Revele;
    case "simplifierNumChamp2":
      return nouvelEtat.simplifierNumChamp2Revele;
    case "simplifierNumFactorisation":
      return nouvelEtat.simplifierNumFactorisationRevele;
    case "simplifierFraction":
      return nouvelEtat.simplifierFractionRevele;
    case "grille":
      return nouvelEtat.grilleRevelee;
    case "intervalle":
      return nouvelEtat.resultats[nouvelEtat.resultats.length - 1].intervalleRevele;
  }
}

/** Calcule le bloc "Réponse attendue" affiché dans la fiche de consultation (`FicheReponseEcran`)
 * pour UNE phase donnée, scopé à l'exercice/phase qui vient juste de se terminer
 * (`etat.exerciceCourant`/`etat.phase`, jamais l'état suivant).
 *
 * Avait initialement reproduit tel quel un ancien panneau (`ResultatPanelInequationRationnelle.tsx`)
 * qui n'avait PAS de bloc "answer-reveal" pour plusieurs phases — `null` partout pour "isoler" en
 * sansFacteurCommun, "denomReduction"/"denomReconnaissance"/"denomChamp1",
 * "reduction"/"reconnaissance"/"champ1", "simplifierDenomReduction"/"simplifierNumReduction" — ce
 * qui faisait disparaître silencieusement "Réponse attendue" dans la fiche de consultation pour ces
 * phases dès qu'elles étaient ratées (bug signalé par l'utilisateur, 2026-10-16 : "on ne voit pas
 * toujours réponse attendue dans la consultation des écrans précédents"). Corrigé en complétant
 * chaque branche manquante avec exactement la même logique/formatage que
 * `ui/recapitulatifInequationRationnelle.ts::calculerRecapitulatifInequationRationnelle`, qui
 * calculait déjà ces valeurs pour le récapitulatif live mais n'était jamais consultée ici — source
 * du décalage entre les deux fonctions. */
function reponseAttenduePhase(etat: EtatSessionInequationRationnelle): ReactNode {
  const exercice = etat.exerciceCourant;
  switch (etat.phase) {
    case "isoler":
      if (exercice.niveau === "niveau2")
        return (
          <>
            Forme isolée attendue : <Katex expression={formatExpressionIsoleeLatex(exercice)} />
          </>
        );
      if (exercice.niveau === "niveau3")
        return (
          <>
            Forme isolée attendue : <Katex expression={formatExpressionIsoleeNiveau3Latex(exercice)} />
          </>
        );
      if (exercice.niveau === "niveau4")
        return (
          <>
            Forme isolée attendue : <Katex expression={formatExpressionIsoleeNiveau4Latex(exercice)} />
          </>
        );
      if (exercice.niveau === "denominateurCarre")
        return (
          <>
            Forme isolée attendue : <Katex expression={formatExpressionIsoleeDenominateurCarreLatex(exercice)} />
          </>
        );
      if (exercice.niveau === "sansFacteurCommun")
        return (
          <>
            Forme isolée attendue : <Katex expression={formatExpressionIsoleeSansFacteurCommunLatex(exercice)} />
          </>
        );
      return null;
    case "combiner":
      if (exercice.niveau === "niveau2") {
        return (
          <>
            Numérateur combiné attendu : <Katex expression={formatLineaireDeveloppeExact(exercice.numerateur.k, exercice.numerateur.p)} />
          </>
        );
      }
      if (
        exercice.niveau === "niveau3" ||
        exercice.niveau === "niveau4" ||
        exercice.niveau === "denominateurCarre" ||
        exercice.niveau === "sansFacteurCommun"
      ) {
        return (
          <>
            Numérateur combiné attendu : <Katex expression={formatMembreGauche(exercice.numerateur.enonce)} />
          </>
        );
      }
      return null;
    case "ce": {
      const pluriel = Array.isArray(exercice.ce);
      const valeurs = (Array.isArray(exercice.ce) ? exercice.ce : [exercice.ce]).map((v) => `x \\neq ${v}`);
      return (
        <>
          Condition{pluriel ? "s" : ""} d'existence attendue{pluriel ? "s" : ""} : <Katex expression={valeurs.join(" \\text{ et } ")} />
        </>
      );
    }
    case "racineNumerateur":
      if (
        exercice.niveau !== "niveau3" &&
        exercice.niveau !== "niveau4" &&
        exercice.niveau !== "denominateurCarre" &&
        exercice.niveau !== "facteurCommun" &&
        exercice.niveau !== "sansFacteurCommun" &&
        exercice.niveau !== "cubique"
      ) {
        return <>Racine du numérateur attendue : {exercice.numerateur.p}</>;
      }
      return null;
    case "denomReduction":
      if (exercice.niveau === "sansFacteurCommun")
        return (
          <>
            Dénominateur réduit attendu : <Katex expression={formatPolynome(exercice.denominateur)} />
          </>
        );
      return null;
    case "denomReconnaissance":
      if (exercice.niveau === "sansFacteurCommun") return <>Méthode attendue (dénominateur) : {libelleCategorie(exercice.denominateur.categorie)}</>;
      return null;
    case "denomChamp1":
      if (exercice.niveau === "sansFacteurCommun") return reponseChamp1Node(exercice.denominateur, "dénominateur");
      return null;
    case "denomFactorisation":
      if (exercice.niveau === "sansFacteurCommun") {
        return (
          <>
            Forme factorisée attendue (dénominateur) :{" "}
            <Katex
              expression={`${formatFormeFactoriseeDepuisRacines(exercice.denominateur.enonce, exercice.denominateur.solution.racines)} = 0`}
            />
          </>
        );
      }
      return null;
    case "miseEnEvidence":
      if (exercice.niveau === "cubique")
        return (
          <>
            Mise en évidence attendue : <Katex expression={`x(${formatMembreGauche(exercice.numerateur.enonce)})`} />
          </>
        );
      return null;
    case "reduction":
      if (exercice.niveau === "niveau3" || exercice.niveau === "niveau4" || exercice.niveau === "denominateurCarre" || exercice.niveau === "sansFacteurCommun")
        return (
          <>
            Numérateur combiné réduit attendu : <Katex expression={formatPolynome(exercice.numerateur)} />
          </>
        );
      if (exercice.niveau === "cubique")
        return (
          <>
            Facteur quadratique réduit attendu : <Katex expression={formatPolynome(exercice.numerateur)} />
          </>
        );
      return null;
    case "reconnaissance":
      if (exercice.niveau === "niveau3" || exercice.niveau === "niveau4" || exercice.niveau === "denominateurCarre" || exercice.niveau === "sansFacteurCommun")
        return <>Méthode attendue (numérateur combiné) : {libelleCategorie(exercice.numerateur.categorie)}</>;
      if (exercice.niveau === "cubique") return <>Méthode attendue (facteur quadratique) : {libelleCategorie(exercice.numerateur.categorie)}</>;
      return null;
    case "champ1":
      if (exercice.niveau === "niveau3" || exercice.niveau === "niveau4" || exercice.niveau === "denominateurCarre" || exercice.niveau === "sansFacteurCommun")
        return reponseChamp1Node(exercice.numerateur, "numérateur combiné");
      if (exercice.niveau === "cubique") return reponseChamp1Node(exercice.numerateur, "facteur quadratique");
      return null;
    case "champ2":
      if (
        exercice.niveau === "niveau3" ||
        exercice.niveau === "niveau4" ||
        exercice.niveau === "denominateurCarre" ||
        exercice.niveau === "sansFacteurCommun"
      ) {
        return <>Racines attendues (numérateur combiné) : {formatRacinesTriees(exercice.numerateur.solution.racines)}</>;
      }
      if (exercice.niveau === "cubique") {
        return <>Racines attendues (facteur quadratique) : {formatRacinesTriees(exercice.numerateur.solution.racines)}</>;
      }
      return null;
    case "factorisation":
      if (
        exercice.niveau === "niveau3" ||
        exercice.niveau === "niveau4" ||
        exercice.niveau === "denominateurCarre" ||
        exercice.niveau === "sansFacteurCommun" ||
        exercice.niveau === "cubique"
      ) {
        return (
          <>
            Forme factorisée attendue ({exercice.niveau === "cubique" ? "facteur quadratique" : "numérateur combiné"}) :{" "}
            <Katex expression={`${formatFormeFactoriseeDepuisRacines(exercice.numerateur.enonce, exercice.numerateur.solution.racines)} = 0`} />
          </>
        );
      }
      return null;
    case "simplifierDenomReduction":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.denominateur) {
        return (
          <>
            Dénominateur mis en évidence attendu : <Katex expression={formatMiseEnEvidenceLatex(exercice.fraction.denominateur)} />
          </>
        );
      }
      return null;
    case "simplifierDenomReconnaissance":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.denominateur) {
        return <>Méthode attendue (dénominateur) : {libelleCategorie(exercice.fraction.denominateur.categorie)}</>;
      }
      return null;
    case "simplifierDenomChamp1":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.denominateur) {
        return reponseChamp1Node(exercice.fraction.denominateur, "dénominateur");
      }
      return null;
    case "simplifierDenomChamp2":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.denominateur) {
        return <>Racines attendues (dénominateur) : {formatRacinesTriees(exercice.fraction.denominateur.solution.racines)}</>;
      }
      return null;
    case "simplifierDenomFactorisation":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.denominateur) {
        const d = exercice.fraction.denominateur;
        return (
          <>
            Forme factorisée attendue (dénominateur) : <Katex expression={`${formatFormeFactoriseeDepuisRacines(d.enonce, d.solution.racines)} = 0`} />
          </>
        );
      }
      return null;
    case "simplifierNumReduction":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.numerateur) {
        return (
          <>
            Numérateur mis en évidence attendu : <Katex expression={formatMiseEnEvidenceLatex(exercice.fraction.numerateur)} />
          </>
        );
      }
      return null;
    case "simplifierNumReconnaissance":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.numerateur) {
        return <>Méthode attendue (numérateur) : {libelleCategorie(exercice.fraction.numerateur.categorie)}</>;
      }
      return null;
    case "simplifierNumChamp1":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.numerateur) {
        return reponseChamp1Node(exercice.fraction.numerateur, "numérateur");
      }
      return null;
    case "simplifierNumChamp2":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.numerateur) {
        return <>Racines attendues (numérateur) : {formatRacinesTriees(exercice.fraction.numerateur.solution.racines)}</>;
      }
      return null;
    case "simplifierNumFactorisation":
      if (exercice.niveau === "facteurCommun" && "categorie" in exercice.fraction.numerateur) {
        const n = exercice.fraction.numerateur;
        return (
          <>
            Forme factorisée attendue (numérateur) : <Katex expression={`${formatFormeFactoriseeDepuisRacines(n.enonce, n.solution.racines)} = 0`} />
          </>
        );
      }
      return null;
    case "simplifierFraction":
      if (exercice.niveau === "facteurCommun") {
        return (
          <>
            Fraction simplifiée attendue : <Katex expression={formatFractionSimplifiee(exercice.fraction)} />
          </>
        );
      }
      return null;
    case "grille":
      return <>Tableau attendu : signe du quotient = {exercice.grille.ligneQuotient.join(" ")}</>;
    case "intervalle":
      return <>Réponse attendue : <Katex expression={`S = ${formatSolutionEnsembleProduitLatex(exercice.solution)}`} /></>;
  }
}

export function AppInequationRationnelle() {
  const [etat, setEtat] = useState<EtatSessionInequationRationnelle>(sessionInitiale);
  /** Instance telle que tirée (avant toute réduction du numérateur ou du dénominateur par la session) :
   * source du corrigé détaillé affiché après une étape ratée — mêmes lettres que le papier. */
  const [exerciceInitial, setExerciceInitial] = useState(() => etat.exerciceCourant);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionInequationRationnelle`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice, comme `enAttente`. */
  const [historique, setHistorique] = useState<EcranClos[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Compteur d'exercices : clé de la zone d'étapes, pour que les champs repartent vides à chaque
   * nouvel exercice même quand il commence par le même écran que le précédent. */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** Appelé juste avant `terminerEtape`, avec l'état AVANT la transition (`etat`, jamais
   * `nouvelEtat`) — réutilise directement `releveRevelePhase`/`reponseAttenduePhase`, déjà écrites
   * pour calculer `validation` sur ce même générateur à ce même point exact (`etat.phase`/
   * `etat.exerciceCourant` juste avant transition). `reponseAttenduePhase` renvoie `null` pour de
   * nombreuses phases (l'ancien panneau n'avait pas de bloc réponse pour elles) — reproduit à
   * l'identique. Jamais appelée pour "intervalle" (dernière phase, clôture toujours immédiatement
   * l'exercice — même convention que `AppAnalyseFonction.tsx`/"tableauSignes"). */
  function ajouterHistorique(votreReponse: ReactNode | undefined, nouvelEtat: EtatSessionInequationRationnelle) {
    const revele = releveRevelePhase(etat, nouvelEtat);
    // Réponse attendue : celle de l'écran de validation, sinon la valeur que cet écran a ajoutée au
    // récapitulatif (plusieurs phases n'avaient aucun bloc réponse → fiche « incorrecte » sans réponse).
    const nouvelle = entreeAjoutee(calculerRecapitulatifInequationRationnelle(etat), calculerRecapitulatifInequationRationnelle(nouvelEtat));
    const attendue = reponseAttenduePhase(etat) ?? (nouvelle ? valeurRecap(nouvelle) : undefined);
    setHistorique((h) => [...h, ecranClos(TITRES_PHASE[etat.phase], votreReponse, revele, aideUtiliseePhase(etat, etat.phase), attendue, corrigeDetailleEcranCourant())]);
  }

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * réellement (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde-fou que
   * `AppAnalyseFonction.tsx`, bug déjà rencontré et corrigé là-bas). */
  function terminerEtape(nouvelEtat: EtatSessionInequationRationnelle, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      ajouterHistorique(votreReponse, nouvelEtat);
      setEnAttente({ etatSuivant: nouvelEtat, revele: releveRevelePhase(etat, nouvelEtat) });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      const session = nouvelleSession();
      setEtat(session);
      setExerciceInitial(session.exerciceCourant);
      setHistorique([]);
      setFicheOuverteIndex(null);
      setNumeroExercice((n) => n + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function onGenererDev(varianteId: string) {
    setEnAttente(null);
    setHistorique([]);
    setFicheOuverteIndex(null);
    setNumeroExercice((n) => n + 1);
    const session = demarrerSessionInequationRationnelle(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(varianteId as VarianteInequationRationnelleId), varianteId));
    setEtat(session);
    setExerciceInitial(session.exerciceCourant);
  }

  const recapitulatif = calculerRecapitulatifInequationRationnelle(etat);
  /**
   * Bloc "Énoncé" fixe (promptcorrectionsgenerateurs764transversal.md, générateur 6, point 2.1) —
   * l'inéquation de départ complète, identique quel que soit l'écran/la phase courante, passée à
   * `enonceFixe` sur chaque composant d'étape concerné. Chaque composant omet automatiquement son
   * propre `expressionAffichee` s'il duplique cette même chaîne (ex. l'écran "isoler", où
   * l'expression affichée EST l'énoncé de départ) — voir EtapeIsolement.tsx.
   */
  const enonceFixe = formatEnonceOriginalComplet(etat.exerciceCourant);
  const exerciceNiveau2 = etat.exerciceCourant.niveau === "niveau2" ? etat.exerciceCourant : undefined;
  const exerciceNiveau3 = etat.exerciceCourant.niveau === "niveau3" ? etat.exerciceCourant : undefined;
  const exerciceNiveau4 = etat.exerciceCourant.niveau === "niveau4" ? etat.exerciceCourant : undefined;
  const exerciceDenominateurCarre = etat.exerciceCourant.niveau === "denominateurCarre" ? etat.exerciceCourant : undefined;
  const exerciceFacteurCommun = etat.exerciceCourant.niveau === "facteurCommun" ? etat.exerciceCourant : undefined;
  const exerciceSansFacteurCommun = etat.exerciceCourant.niveau === "sansFacteurCommun" ? etat.exerciceCourant : undefined;
  const exerciceCubique = etat.exerciceCourant.niveau === "cubique" ? etat.exerciceCourant : undefined;
  const exerciceNumerateurLineaire =
    etat.exerciceCourant.niveau !== "niveau3" &&
    etat.exerciceCourant.niveau !== "niveau4" &&
    etat.exerciceCourant.niveau !== "denominateurCarre" &&
    etat.exerciceCourant.niveau !== "facteurCommun" &&
    etat.exerciceCourant.niveau !== "sansFacteurCommun" &&
    etat.exerciceCourant.niveau !== "cubique"
      ? etat.exerciceCourant
      : undefined;
  const exerciceNumerateurQuadratique =
    etat.exerciceCourant.niveau === "niveau3" ||
    etat.exerciceCourant.niveau === "niveau4" ||
    etat.exerciceCourant.niveau === "denominateurCarre" ||
    etat.exerciceCourant.niveau === "sansFacteurCommun" ||
    etat.exerciceCourant.niveau === "cubique"
      ? etat.exerciceCourant
      : undefined;

  /**
   * Bloc de travail "N(x) = ..." (numérateur combiné isolé). Affiche N(x) sous sa forme factorisée
   * dès que sa propre factorisation est confirmée, jamais régressé vers la forme développée
   * ensuite (point 2.3.3) — même primitive `numerateurCombineEstFactorise` que celle qui alimentait
   * l'ancien bloc "État actuel" (retiré, désormais redondant avec le récapitulatif), jamais
   * recalculée différemment. Pour `cubique`, `exercice.numerateur` ne représente que le facteur
   * quadratique RESTANT après mise en évidence de x (pas N(x) tout entier, voir
   * core/inequationRationnelle.types.ts) : le préfixe "N(x) =" y serait trompeur, remplacé par un
   * libellé textuel baké directement dans le LaTeX (même convention que formatLigneNumerateurLabel)
   * — ce bloc n'a plus de label externe séparé depuis la restructuration en 3 blocs (`expressionAffichee`
   * n'affiche qu'une simple équation-box, sans en-tête).
   */
  function blocNumerateurQuadratique(exercice: NonNullable<typeof exerciceNumerateurQuadratique>): string {
    const factorise = numerateurCombineEstFactorise(exercice, etat);
    const quadratique = factorise
      ? formatFormeFactoriseeDepuisRacines(exercice.numerateur.enonce, exercice.numerateur.solution.racines)
      : formatMembreGauche(exercice.numerateur.enonce);
    return exercice.niveau === "cubique" ? `\\text{Facteur quadratique restant : } ${quadratique}` : `N(x) = ${quadratique}`;
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return (
          <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeInequationRationnelle(exerciceInitial), lettrePhaseInequationRationnelle(exerciceInitial, etat.phase))} />
        );
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        messageRevele: /econnaissance/.test(etat.phase) ? "Ce n'était pas la bonne réponse." : undefined,
        figureApres:
          etat.phase === "grille" || etat.phase === "intervalle" ? (
            <CourbeSignes
              f={(x) => valeurQuotientEtudie(exerciceInitial, x)}
              zeros={exerciceInitial.racines.filter((r) => !valeursInterditesQuotient(exerciceInitial).includes(r))}
              interdites={valeursInterditesQuotient(exerciceInitial)}
              solution={exerciceInitial.solution}
              nom="Q(x)"
            />
          ) : undefined,
        reponseAttendue: reponseAttenduePhase(etat),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">Inéquations rationnelles</h1>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
      </header>

      <main className="card">
        <ProgressionPuces segments={segmentsDepuisHistorique(historique, ordrePhases(etat).length, !enAttente)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />

        <div className="card-body">
          <EnTeteExercice
            consigneGenerale={CONSIGNE_GENERALE}
            blocDonnees={
              <div className="equation-box">
                <Katex expression={enonceFixe} block />
              </div>
            }
          />
          <Fragment key={numeroExercice}>
          {etat.phase === "isoler" && exerciceNiveau2 ? (
            <EtapeIsolement
              key="isoler"
              expressionAffichee={formatEnonceOriginalNiveau2Latex(exerciceNiveau2)}
              question="Réécris cette inéquation avec 0 au membre de droite."
              label="Inéquation isolée"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerIsolementRationnelle(v, exerciceNiveau2)}
              placeholder="ex : (2x+1)/(x-3) - 5 < 0"
              aideActivee={etat.aideIsolerUtilisee}
              onActiverAide={() => setEtat(activerAideIsoler(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseIsoler(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "isoler" && exerciceNiveau3 ? (
            <EtapeIsolement
              key="isoler"
              expressionAffichee={formatEnonceOriginalNiveau3Latex(exerciceNiveau3)}
              question="Réécris cette inéquation avec 0 au membre de droite."
              label="Inéquation isolée"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerIsolementRationnelleNiveau3(v, exerciceNiveau3)}
              placeholder="ex : (2x+1)/(x-3) - (x+4) < 0"
              aideActivee={etat.aideIsolerUtilisee}
              onActiverAide={() => setEtat(activerAideIsoler(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseIsoler(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "isoler" && exerciceNiveau4 ? (
            <EtapeIsolement
              key="isoler"
              expressionAffichee={formatEnonceOriginalNiveau4Latex(exerciceNiveau4)}
              question="Réécris cette inéquation avec 0 au membre de droite."
              label="Inéquation isolée"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerIsolementRationnelleNiveau4(v, exerciceNiveau4)}
              placeholder="ex : (x+1)/(x-2) - (3x-1)/(x+4) >= 0"
              aideActivee={etat.aideIsolerUtilisee}
              onActiverAide={() => setEtat(activerAideIsoler(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseIsoler(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "isoler" && exerciceDenominateurCarre ? (
            <EtapeIsolement
              key="isoler"
              expressionAffichee={formatEnonceOriginalDenominateurCarreLatex(exerciceDenominateurCarre)}
              question="Réécris cette inéquation avec 0 au membre de droite."
              label="Inéquation isolée"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerIsolementDenominateurCarre(v, exerciceDenominateurCarre)}
              placeholder="ex : 7/(x-1)^2 - 2 < 0"
              aideActivee={etat.aideIsolerUtilisee}
              onActiverAide={() => setEtat(activerAideIsoler(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseIsoler(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "isoler" && exerciceSansFacteurCommun ? (
            <EtapeIsolement
              key="isoler"
              expressionAffichee={formatEnonceOriginalSansFacteurCommunLatex(exerciceSansFacteurCommun)}
              question="Réécris cette inéquation avec 0 au membre de droite."
              label="Inéquation isolée"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerIsolementSansFacteurCommun(v, exerciceSansFacteurCommun)}
              placeholder="ex : (x^2+1)/(x^2-4) - 2 > 0"
              aideActivee={etat.aideIsolerUtilisee}
              onActiverAide={() => setEtat(activerAideIsoler(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseIsoler(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "combiner" && exerciceNiveau2 ? (
            <EtapeIsolement
              key="combiner"
              expressionAffichee={formatExpressionIsoleeLatex(exerciceNiveau2)}
              question="Combine cette expression en une seule fraction. Quel est le numérateur obtenu ?"
              label={`Numérateur (dénominateur inchangé : ${formatLineaireDeveloppeExact(exerciceNiveau2.denominateur.k, exerciceNiveau2.denominateur.p)})`}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerCombiner(v, exerciceNiveau2.numerateur)}
              placeholder="ex : -3x + 7"
              texteAide="Mets au même dénominateur : la constante k s'écrit k·D(x)/D(x). Le numérateur devient N(x) − k·D(x) : développe puis réduis."
              aideActivee={etat.aideCombinerUtilisee}
              onActiverAide={() => setEtat(activerAideCombiner(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseCombiner(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "combiner" && exerciceNiveau3 ? (
            <EtapeIsolement
              key="combiner"
              expressionAffichee={formatExpressionIsoleeNiveau3Latex(exerciceNiveau3)}
              question="Combine cette expression en une seule fraction. Quel est le numérateur obtenu (développé) ?"
              label={`Numérateur (dénominateur inchangé : ${formatLineaireDeveloppeExact(exerciceNiveau3.denominateur.k, exerciceNiveau3.denominateur.p)})`}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerCombinerQuadratique(v, exerciceNiveau3.numerateur)}
              placeholder="ex : 2x^2 - 5x + 3"
              texteAide="Mets au même dénominateur : le terme du 1er degré P(x) s'écrit P(x)·D(x)/D(x). Le numérateur devient N(x) − P(x)·D(x) : développe le produit puis réduis."
              aideActivee={etat.aideCombinerUtilisee}
              onActiverAide={() => setEtat(activerAideCombiner(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseCombiner(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "combiner" && exerciceNiveau4 ? (
            <EtapeIsolement
              key="combiner"
              expressionAffichee={formatExpressionIsoleeNiveau4Latex(exerciceNiveau4)}
              question="Combine cette expression en une seule fraction. Quel est le numérateur obtenu (développé) ?"
              label={`Numérateur (dénominateur inchangé : (${formatLineaireDeveloppeExact(exerciceNiveau4.denominateurGauche.k, exerciceNiveau4.denominateurGauche.p)})(${formatLineaireDeveloppeExact(exerciceNiveau4.denominateurDroit.k, exerciceNiveau4.denominateurDroit.p)}))`}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerCombinerQuadratique(v, exerciceNiveau4.numerateur)}
              placeholder="ex : 2x^2 - 5x + 3"
              texteAide="Mets au même dénominateur D₁(x)·D₂(x) : le numérateur devient N₁(x)·D₂(x) − N₂(x)·D₁(x). Développe chaque produit puis réduis."
              aideActivee={etat.aideCombinerUtilisee}
              onActiverAide={() => setEtat(activerAideCombiner(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseCombiner(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "combiner" && exerciceDenominateurCarre ? (
            <EtapeIsolement
              key="combiner"
              expressionAffichee={formatExpressionIsoleeDenominateurCarreLatex(exerciceDenominateurCarre)}
              question="Combine cette expression en une seule fraction. Quel est le numérateur obtenu (développé) ?"
              label={`Numérateur (dénominateur inchangé : (${formatLineaireDeveloppeExact(exerciceDenominateurCarre.denominateur.k, exerciceDenominateurCarre.denominateur.p)})²)`}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerCombinerQuadratique(v, exerciceDenominateurCarre.numerateur)}
              placeholder="ex : 2x^2 - 5x + 3"
              texteAide="Mets au même dénominateur D(x)², où D(x) est l'expression élevée au carré : la constante k s'écrit k·D(x)²/D(x)². Le numérateur devient A − k·D(x)² : développe le carré puis réduis."
              aideActivee={etat.aideCombinerUtilisee}
              onActiverAide={() => setEtat(activerAideCombiner(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseCombiner(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "combiner" && exerciceSansFacteurCommun ? (
            <EtapeIsolement
              key="combiner"
              expressionAffichee={formatExpressionIsoleeSansFacteurCommunLatex(exerciceSansFacteurCommun)}
              question="Combine cette expression en une seule fraction. Quel est le numérateur obtenu (développé) ?"
              label={`Numérateur (dénominateur inchangé : ${formatMembreGauche(exerciceSansFacteurCommun.denominateur.enonce)})`}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerCombinerQuadratique(v, exerciceSansFacteurCommun.numerateur)}
              placeholder="ex : 2x^2 - 5x + 3"
              texteAide="Mets au même dénominateur : la constante k s'écrit k·D(x)/D(x). Le numérateur devient N(x) − k·D(x) : développe puis réduis."
              aideActivee={etat.aideCombinerUtilisee}
              onActiverAide={() => setEtat(activerAideCombiner(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseCombiner(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "denomReduction" && exerciceSansFacteurCommun ? (
            <EtapeReductionCoefficients
              placeholder="ex : x^2 - 3x + 2"
              key="denomReduction"
              exercice={exerciceSansFacteurCommun.denominateur}
              nom="dénominateur"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerReductionCoefficients(exerciceSansFacteurCommun.denominateur, v)}
              aideActivee={etat.aideDenomReductionUtilisee}
              onActiverAide={() => setEtat(activerAideDenomReduction(etat))}
              aides={aidesReduction(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseDenomReduction(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "denomReconnaissance" && exerciceSansFacteurCommun ? (
            <EtapeReconnaissance
              key="denomReconnaissance"
              exercice={exerciceSansFacteurCommun.denominateur}
              expressionAffichee={formatEquationDenominateur(exerciceSansFacteurCommun.denominateur)}
              question="Quelle est la méthode la plus rapide pour factoriser ce dénominateur ?"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={TENTATIVES_CHOIX_FERME}
              recapitulatif={recapitulatif}
              onChoisir={(choix: Categorie) => terminerEtape(soumettreReponseDenomReconnaissance(etat, choix), libelleCategorie(choix))}
              aides={aidesMethodeFacteur()}
              validation={validation}
            />
          ) : etat.phase === "denomChamp1" && exerciceSansFacteurCommun ? (
            <EtapeChamp1
              key="denomChamp1"
              exercice={exerciceSansFacteurCommun.denominateur}
              expressionAffichee={formatEquationDenominateur(exerciceSansFacteurCommun.denominateur)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerChampPrincipal(exerciceSansFacteurCommun.denominateur, v)}
              aideActivee={etat.aideDenomChamp1Utilisee}
              onActiverAide={() => setEtat(activerAideDenomChamp1(etat))}
              aides={aidesChamp1Categorie(exerciceSansFacteurCommun.denominateur)}
              messageCible={(exerciceSansFacteurCommun.denominateur).categorie === "cas_general" ? (v) => messageDelta(exerciceSansFacteurCommun.denominateur, v) : undefined}
              onValider={(reponse) => terminerEtape(soumettreReponseDenomChamp1(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "denomFactorisation" && exerciceSansFacteurCommun ? (
            <EtapeChamp1
              key="denomFactorisation"
              exercice={exerciceSansFacteurCommun.denominateur}
              expressionAffichee={formatEquationDenominateur(exerciceSansFacteurCommun.denominateur)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              labelFactorisation="Forme factorisée"
              etapeFactorisationForcee
              diagnostiquer={(v) => diagnostiquerFactorisationCasGeneral(exerciceSansFacteurCommun.denominateur, v)}
              aideActivee={etat.aideDenomFactorisationUtilisee}
              onActiverAide={() => setEtat(activerAideDenomFactorisation(etat))}
              aides={aidesFactorisationApresDelta()}
              onValider={(reponse) => terminerEtape(soumettreReponseDenomFactorisation(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceSansFacteurCommun ? (
            <EtapeRacinesFlexibles
              key="ce"
              exercice={exerciceSansFacteurCommun.denominateur}
              expressionAffichee={formatEnonceCombineSansFacteurCommunLatex(exerciceSansFacteurCommun)}
              labelChamp="Conditions d'existence (CE)"
              question="Quelles sont les conditions d'existence ?"
              libellePasDe="Pas de CE"
              libelleAuMoins="Au moins une CE"
              placeholderPrefixe="CE"
              prefixeChamp="x \neq"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              texteAide="Une fois le dénominateur factorisé, chaque facteur égalé à 0 donne une condition d'existence (CE)."
              aideActivee={etat.aideCeUtilisee}
              onActiverAide={() => setEtat(activerAideCe(etat))}
              aides={aidesCE()}
              onValider={(valeurs) => terminerEtape(soumettreReponseCEListe(etat, valeurs), formatCoupleSaisi(valeurs, "x ≠", "Pas de CE"))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceCubique ? (
            <EtapeCEDirecte
              key="ce"
              expressionAffichee={formatEnonceCubiqueLatex(exerciceCubique)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesCE()}
              onValider={(reponse) => terminerEtape(soumettreReponseCE(etat, reponse), formatCESaisie(reponse))}
              validation={validation}
            />
          ) : etat.phase === "miseEnEvidence" && exerciceCubique ? (
            <EtapeIsolement
              key="miseEnEvidence"
              expressionAffichee={formatEnonceCubiqueLatex(exerciceCubique)}
              question="Mets x en évidence dans ce numérateur."
              label="Factorisation"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerMiseEnEvidenceCubique(v, exerciceCubique.numerateur.enonce)}
              texteAide="Sors le facteur x du numérateur."
              placeholder="ex : x(2x^2 - 5x + 3)"
              aideActivee={etat.aideMiseEnEvidenceUtilisee}
              onActiverAide={() => setEtat(activerAideMiseEnEvidence(etat))}
              aides={aidesIsolement(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseMiseEnEvidence(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceNiveau3 ? (
            <EtapeCEDirecte
              key="ce"
              expressionAffichee={formatEnonceCombineNiveau3Latex(exerciceNiveau3)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesCE()}
              onValider={(reponse) => terminerEtape(soumettreReponseCE(etat, reponse), formatCESaisie(reponse))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceDenominateurCarre ? (
            <EtapeCEDirecte
              key="ce"
              expressionAffichee={formatEnonceCombineDenominateurCarreLatex(exerciceDenominateurCarre)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesCE()}
              onValider={(reponse) => terminerEtape(soumettreReponseCE(etat, reponse), formatCESaisie(reponse))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceNiveau4 ? (
            <EtapeRacinesFlexibles
              key="ce"
              exercice={exerciceNiveau4.numerateur}
              expressionAffichee={formatEnonceCombineNiveau4Latex(exerciceNiveau4)}
              labelChamp="Conditions d'existence (CE)"
              question="Quelles sont les conditions d'existence ?"
              libellePasDe="Pas de CE"
              libelleAuMoins="Au moins une CE"
              placeholderPrefixe="CE"
              prefixeChamp="x \neq"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              texteAide="Une fois le dénominateur factorisé, chaque facteur égalé à 0 donne une condition d'existence (CE)."
              aideActivee={etat.aideCeUtilisee}
              onActiverAide={() => setEtat(activerAideCe(etat))}
              aides={aidesCE()}
              onValider={(valeurs) => terminerEtape(soumettreReponseCEListe(etat, valeurs), formatCoupleSaisi(valeurs, "x ≠", "Pas de CE"))}
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceFacteurCommun ? (
            <EtapeRacinesFlexibles
              key="ce"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEnonceFacteurCommunLatex(exerciceFacteurCommun)}
              labelChamp="Conditions d'existence (CE)"
              question="Quelles sont les conditions d'existence ?"
              libellePasDe="Pas de CE"
              libelleAuMoins="Au moins une CE"
              placeholderPrefixe="CE"
              prefixeChamp="x \neq"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              texteAide="Une fois le dénominateur factorisé, chaque facteur égalé à 0 donne une condition d'existence (CE)."
              aideActivee={etat.aideCeUtilisee}
              onActiverAide={() => setEtat(activerAideCe(etat))}
              aides={aidesCE()}
              onValider={(valeurs) => terminerEtape(soumettreReponseCEListe(etat, valeurs), formatCoupleSaisi(valeurs, "x ≠", "Pas de CE"))}
              validation={validation}
            />
          ) : etat.phase === "simplifierDenomReduction" && exerciceFacteurCommun ? (
            <EtapeReductionCoefficients
              placeholder="ex : 3(x^2 - 2x + 5)"
              key="simplifierDenomReduction"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              nom="dénominateur"
              variante="miseEnEvidence"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              expressionAfficheeTermes={[formatEquationDenominateur(denominateurFacteurCommun(exerciceFacteurCommun))]}
              diagnostiquer={(v) => diagnostiquerMiseEnEvidenceFraction(denominateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierDenomReductionUtilisee}
              onActiverAide={() => setEtat(activerAideSimplifierDenomReduction(etat))}
              aides={aidesReduction(true)}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierDenomReduction(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierDenomReconnaissance" && exerciceFacteurCommun ? (
            <EtapeReconnaissance
              key="simplifierDenomReconnaissance"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationDenominateur(denominateurFacteurCommun(exerciceFacteurCommun))}
              question="Quelle est la méthode la plus rapide pour factoriser ce dénominateur ?"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={TENTATIVES_CHOIX_FERME}
              recapitulatif={recapitulatif}
              onChoisir={(choix: Categorie) => terminerEtape(soumettreChoixSimplifierDenomCategorie(etat, choix), libelleCategorie(choix))}
              aides={aidesMethodeFacteur()}
              validation={validation}
            />
          ) : etat.phase === "simplifierDenomChamp1" && exerciceFacteurCommun ? (
            <EtapeChamp1
              key="simplifierDenomChamp1"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationDenominateur(denominateurFacteurCommun(exerciceFacteurCommun))}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerChampPrincipal(denominateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierDenomChamp1Utilisee}
              onActiverAide={() => setEtat(activerAideSimplifierDenomChamp1(etat))}
              aides={aidesChamp1Categorie(denominateurFacteurCommun(exerciceFacteurCommun))}
              messageCible={(denominateurFacteurCommun(exerciceFacteurCommun)).categorie === "cas_general" ? (v) => messageDelta(denominateurFacteurCommun(exerciceFacteurCommun), v) : undefined}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierDenomChamp1(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierDenomChamp2" && exerciceFacteurCommun ? (
            <EtapeRacinesFlexibles
              key="simplifierDenomChamp2"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationDenominateur(denominateurFacteurCommun(exerciceFacteurCommun))}
              prefixeChamp="x ="
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aideActivee={etat.aideSimplifierDenomChamp2Utilisee}
              onActiverAide={() => setEtat(activerAideSimplifierDenomChamp2(etat))}
              aides={aidesRacinesFacteur(denominateurFacteurCommun(exerciceFacteurCommun))}
              onValider={(racines) =>
                terminerEtape(soumettreReponseSimplifierDenomChamp2(etat, racines), formatCoupleSaisi(racines, "x =", "Pas de racine"))
              }
              validation={validation}
            />
          ) : etat.phase === "simplifierDenomFactorisation" && exerciceFacteurCommun ? (
            <EtapeChamp1
              key="simplifierDenomFactorisation"
              exercice={denominateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationDenominateur(denominateurFacteurCommun(exerciceFacteurCommun))}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              labelFactorisation="Forme factorisée"
              etapeFactorisationForcee
              diagnostiquer={(v) => diagnostiquerFactorisationCasGeneral(denominateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierDenomFactorisationUtilisee}
              onActiverAide={() => setEtat(activerAideSimplifierDenomFactorisation(etat))}
              aides={aidesFactorisationApresDelta()}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierDenomFactorisation(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierNumReduction" && exerciceFacteurCommun ? (
            <EtapeReductionCoefficients
              placeholder="ex : 3(x^2 - 2x + 5)"
              key="simplifierNumReduction"
              exercice={numerateurFacteurCommun(exerciceFacteurCommun)}
              nom="numérateur"
              variante="miseEnEvidence"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              expressionAfficheeTermes={[formatEquationNumerateur(numerateurFacteurCommun(exerciceFacteurCommun))]}
              diagnostiquer={(v) => diagnostiquerMiseEnEvidenceFraction(numerateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierNumReductionUtilisee}
              onActiverAide={() => setEtat(activerAideSimplifierNumReduction(etat))}
              aides={aidesReduction(true)}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierNumReduction(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierNumReconnaissance" && exerciceFacteurCommun ? (
            <EtapeReconnaissance
              key="simplifierNumReconnaissance"
              exercice={numerateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationNumerateur(numerateurFacteurCommun(exerciceFacteurCommun))}
              question="Quelle est la méthode la plus rapide pour factoriser ce numérateur ?"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={TENTATIVES_CHOIX_FERME}
              recapitulatif={recapitulatif}
              onChoisir={(choix: Categorie) => terminerEtape(soumettreChoixSimplifierNumCategorie(etat, choix), libelleCategorie(choix))}
              aides={aidesMethodeFacteur()}
              validation={validation}
            />
          ) : etat.phase === "simplifierNumChamp1" && exerciceFacteurCommun ? (
            <EtapeChamp1
              key="simplifierNumChamp1"
              exercice={numerateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationNumerateur(numerateurFacteurCommun(exerciceFacteurCommun))}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerChampPrincipal(numerateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierNumChamp1Utilisee}
              onActiverAide={() => setEtat(activerAideSimplifierNumChamp1(etat))}
              aides={aidesChamp1Categorie(numerateurFacteurCommun(exerciceFacteurCommun))}
              messageCible={(numerateurFacteurCommun(exerciceFacteurCommun)).categorie === "cas_general" ? (v) => messageDelta(numerateurFacteurCommun(exerciceFacteurCommun), v) : undefined}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierNumChamp1(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierNumChamp2" && exerciceFacteurCommun ? (
            <EtapeRacinesFlexibles
              key="simplifierNumChamp2"
              exercice={numerateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationNumerateur(numerateurFacteurCommun(exerciceFacteurCommun))}
              prefixeChamp="x ="
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aideActivee={etat.aideSimplifierNumChamp2Utilisee}
              onActiverAide={() => setEtat(activerAideSimplifierNumChamp2(etat))}
              aides={aidesRacinesFacteur(numerateurFacteurCommun(exerciceFacteurCommun))}
              onValider={(racines) =>
                terminerEtape(soumettreReponseSimplifierNumChamp2(etat, racines), formatCoupleSaisi(racines, "x =", "Pas de racine"))
              }
              validation={validation}
            />
          ) : etat.phase === "simplifierNumFactorisation" && exerciceFacteurCommun ? (
            <EtapeChamp1
              key="simplifierNumFactorisation"
              exercice={numerateurFacteurCommun(exerciceFacteurCommun)}
              expressionAffichee={formatEquationNumerateur(numerateurFacteurCommun(exerciceFacteurCommun))}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              labelFactorisation="Forme factorisée"
              etapeFactorisationForcee
              diagnostiquer={(v) => diagnostiquerFactorisationCasGeneral(numerateurFacteurCommun(exerciceFacteurCommun), v)}
              aideActivee={etat.aideSimplifierNumFactorisationUtilisee}
              onActiverAide={() => setEtat(activerAideSimplifierNumFactorisation(etat))}
              aides={aidesFactorisationApresDelta()}
              onValider={(reponse) => terminerEtape(soumettreReponseSimplifierNumFactorisation(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "simplifierFraction" && exerciceFacteurCommun ? (
            <EtapeSimplification
              placeholders={["ex : x + 2", "ex : x - 3"]}
              key="simplifierFraction"
              expressionAffichee={formatEnonceFacteurCommunLatex(exerciceFacteurCommun)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(n, d) => diagnostiquerSimplification(exerciceFacteurCommun.fraction, n, d)}
              aideActivee={etat.aideSimplifierFractionUtilisee}
              onActiverAide={() => setEtat(activerAideSimplifierFraction(etat))}
              aides={aidesSimplificationFraction()}
              onValider={(numerateur, denominateur) =>
                terminerEtape(soumettreReponseSimplifierFraction(etat, numerateur, denominateur), saisieEnLatex(`(${numerateur})/(${denominateur})`))
              }
              validation={validation}
            />
          ) : etat.phase === "ce" && exerciceNumerateurLineaire ? (
            <EtapeCEDirecte
              key="ce"
              expressionAffichee={formatEnonceInequationRationnelleLatex(exerciceNumerateurLineaire)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesCE()}
              onValider={(reponse) => terminerEtape(soumettreReponseCE(etat, reponse), formatCESaisie(reponse))}
              validation={validation}
            />
          ) : etat.phase === "racineNumerateur" && exerciceNumerateurLineaire ? (
            <EtapeCEDirecte
              key="racineNumerateur"
              expressionAffichee={formatEnonceInequationRationnelleLatex(exerciceNumerateurLineaire)}
              question="Quelle est la racine du numérateur ?"
              label="Racine du numérateur"
              libellePasDe="Pas de racine"
              libelleAuMoins="Au moins une racine"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesCE()}
              onValider={(reponse) => terminerEtape(soumettreReponseRacineNumerateur(etat, reponse), reponse === "aucune" ? "Pas de racine" : `x = ${reponse.replace("-", "−").replace(".", ",")}`)}
              validation={validation}
            />
          ) : etat.phase === "reduction" && exerciceNumerateurQuadratique ? (
            <EtapeReductionCoefficients
              placeholder="ex : x^2 - 3x + 2"
              key="reduction"
              exercice={exerciceNumerateurQuadratique.numerateur}
              nom="numérateur"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              expressionAfficheeTermes={[blocNumerateurQuadratique(exerciceNumerateurQuadratique)]}
              diagnostiquer={(v) => diagnostiquerReductionCoefficients(exerciceNumerateurQuadratique.numerateur, v)}
              aideActivee={etat.aideReductionUtilisee}
              onActiverAide={() => setEtat(activerAideReduction(etat))}
              aides={aidesReduction(false)}
              onValider={(reponse) => terminerEtape(soumettreReponseReduction(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "reconnaissance" && exerciceNumerateurQuadratique ? (
            <EtapeReconnaissance
              key="reconnaissance"
              exercice={exerciceNumerateurQuadratique.numerateur}
              expressionAffichee={blocNumerateurQuadratique(exerciceNumerateurQuadratique)}
              question="Quelle est la méthode la plus rapide pour factoriser ce numérateur ?"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={TENTATIVES_CHOIX_FERME}
              recapitulatif={recapitulatif}
              onChoisir={(choix: Categorie) => terminerEtape(soumettreReponseReconnaissance(etat, choix), libelleCategorie(choix))}
              aides={aidesMethodeFacteur()}
              validation={validation}
            />
          ) : etat.phase === "champ1" && exerciceNumerateurQuadratique ? (
            <EtapeChamp1
              key="champ1"
              exercice={exerciceNumerateurQuadratique.numerateur}
              expressionAffichee={blocNumerateurQuadratique(exerciceNumerateurQuadratique)}
              labelFactorisation="Factorise le numérateur"
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              diagnostiquer={(v) => diagnostiquerChampPrincipal(exerciceNumerateurQuadratique.numerateur, v)}
              aideActivee={etat.aideChamp1Utilisee}
              onActiverAide={() => setEtat(activerAideChamp1(etat))}
              aides={aidesChamp1Categorie(exerciceNumerateurQuadratique.numerateur)}
              messageCible={(exerciceNumerateurQuadratique.numerateur).categorie === "cas_general" ? (v) => messageDelta(exerciceNumerateurQuadratique.numerateur, v) : undefined}
              onValider={(reponse) => terminerEtape(soumettreReponseChamp1(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "champ2" && exerciceNumerateurQuadratique ? (
            <EtapeRacinesFlexibles
              key="champ2"
              exercice={exerciceNumerateurQuadratique.numerateur}
              expressionAffichee={blocNumerateurQuadratique(exerciceNumerateurQuadratique)}
              prefixeChamp="x ="
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aideActivee={etat.aideChamp2Utilisee}
              onActiverAide={() => setEtat(activerAideChamp2(etat))}
              aides={aidesRacinesFacteur(exerciceNumerateurQuadratique.numerateur)}
              onValider={(racines) => terminerEtape(soumettreReponseChamp2(etat, racines), formatCoupleSaisi(racines, "x =", "Pas de racine"))}
              validation={validation}
            />
          ) : etat.phase === "factorisation" && exerciceNumerateurQuadratique ? (
            <EtapeChamp1
              key="factorisation"
              exercice={exerciceNumerateurQuadratique.numerateur}
              expressionAffichee={blocNumerateurQuadratique(exerciceNumerateurQuadratique)}
              enonceFixe={enonceFixe}
              masquerBlocDonnees
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              labelFactorisation="Forme factorisée"
              etapeFactorisationForcee
              diagnostiquer={(v) => diagnostiquerFactorisationCasGeneral(exerciceNumerateurQuadratique.numerateur, v)}
              aideActivee={etat.aideFactorisationUtilisee}
              onActiverAide={() => setEtat(activerAideFactorisation(etat))}
              aides={aidesFactorisationApresDelta()}
              onValider={(reponse) => terminerEtape(soumettreReponseFactorisation(etat, reponse), saisieEnLatex(reponse))}
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceNiveau3 ? (
            <EtapeGrilleQuotientNiveau3
              exercice={exerciceNiveau3}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotientNiveau3) => terminerEtape(soumettreReponseGrilleNiveau3(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)}
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceNiveau4 ? (
            <EtapeGrilleQuotientNiveau4
              exercice={exerciceNiveau4}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotientNiveau4) => terminerEtape(soumettreReponseGrilleNiveau4(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)}
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceDenominateurCarre ? (
            <EtapeGrilleQuotientDenominateurCarre
              exercice={exerciceDenominateurCarre}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotientNiveau3) => terminerEtape(soumettreReponseGrilleNiveau3(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)}
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceFacteurCommun ? (
            <EtapeGrilleQuotientFacteurCommun
              exercice={exerciceFacteurCommun}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotient) => terminerEtape(soumettreReponseGrille(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)}
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceSansFacteurCommun ? (
            <EtapeGrilleQuotientSansFacteurCommun
              exercice={exerciceSansFacteurCommun}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotientSansFacteurCommun) =>
                terminerEtape(soumettreReponseGrilleNiveau4(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)
              }
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceCubique ? (
            <EtapeGrilleQuotientCubique
              exercice={exerciceCubique}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotientCubique) =>
                terminerEtape(soumettreReponseGrilleCubique(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)
              }
              validation={validation}
            />
          ) : etat.phase === "grille" && exerciceNumerateurLineaire ? (
            <EtapeGrilleQuotient
              exercice={exerciceNumerateurLineaire}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aides={aidesGrilleSignes(true)}
              onValider={(reponse: GrilleQuotient) => terminerEtape(soumettreReponseGrille(etat, reponse), `Signe du quotient : ${reponse.ligneQuotient.join(" ").replace(/-/g, "−")}`)}
              validation={validation}
            />
          ) : (
            <EtapeIntervalleQuotient
              exercice={etat.exerciceCourant}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              recapitulatif={recapitulatif}
              aideActivee={etat.aideUtilisee}
              onActiverAide={() => setEtat(activerAideIntervalleQuotient(etat))}
              aideTexte={aideTexteIntervalleProduit(etat.exerciceCourant.symbole, true)}
              messageCible={(r) => messageIntervalleProduit(etat.exerciceCourant.solution, r, valeursInterditesQuotient(etat.exerciceCourant))}
              onValider={(reponse: SolutionEnsembleProduit) => terminerEtape(soumettreReponseIntervalle(etat, reponse), <Katex expression={`S = ${formatSolutionEnsembleProduitLatex(reponse)}`} />)}
              validation={validation}
            />
          )}{" "}
          </Fragment>
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex].entree} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
