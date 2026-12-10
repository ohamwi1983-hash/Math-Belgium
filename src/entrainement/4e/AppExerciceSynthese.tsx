import { useState } from "react";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeExerciceSynthese, lettrePhaseExerciceSynthese } from "./generateurs/exerciceSynthese/corrigeDetaille";
import type { ReactNode } from "react";
import type { ReglagesSession } from "./core/session.types";
import {
  activerAideSuivante,
  demarrerSessionExerciceSynthese,
  soumettreReponseBoxplot,
  soumettreReponseBtIntervalle,
  soumettreReponseBtPourcent,
  soumettreReponseCentres,
  soumettreReponseLecture,
  soumettreReponseMediane,
  soumettreReponseMinMaxMode,
  soumettreReponsePolygone,
  soumettreReponseQ1,
  soumettreReponseQ3,
  soumettreReponseQuotient,
  soumettreReponseSommes,
  soumettreReponseSynthese,
  soumettreReponseTableau,
  soumettreReponseVarianceEcartType,
} from "./moteur/sessionExerciceSynthese";
import type { EtatSessionExerciceSynthese, PhaseExerciceSynthese } from "./moteur/typesExerciceSynthese";
import { SEQUENCES } from "./moteur/typesExerciceSynthese";
import {
  versBoiteMoustaches,
  versDispersion,
  versMedianeClasses,
  versMedianeDiscrete,
  versMoyennePondereeClasses,
  versMoyennePonderee,
} from "./moteur/verificationExerciceSynthese";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSynthese } from "./generateurs/exerciceSynthese";
import type { ExerciceSynthese, VarianteExerciceSynthese } from "./core/exerciceSynthese.types";
import { SelecteurVarianteDev } from "./components/SelecteurVarianteDev";
import { CalculatriceScientifique } from "./components/CalculatriceScientifique";
import { EtapeCentresMoyennePonderee } from "./components/EtapeCentresMoyennePonderee";
import { EtapeSommesMoyennePonderee } from "./components/EtapeSommesMoyennePonderee";
import { EtapeQuotientMoyennePonderee } from "./components/EtapeQuotientMoyennePonderee";
import { EtapeMedianeDiscrete } from "./components/EtapeMedianeDiscrete";
import { EtapeQ1Mediane } from "./components/EtapeQ1Mediane";
import { EtapeQ3Mediane } from "./components/EtapeQ3Mediane";
import { EtapeMinMaxModeMediane } from "./components/EtapeMinMaxModeMediane";
import { EtapePolygoneMediane } from "./components/EtapePolygoneMediane";
import { EtapeLectureMediane } from "./components/EtapeLectureMediane";
import { EtapeSyntheseMediane } from "./components/EtapeSyntheseMediane";
import { EtapeConstruction } from "./components/EtapeConstruction";
import { EtapeTableauDispersion } from "./components/EtapeTableauDispersion";
import { EtapeVarianceEcartTypeDispersion } from "./components/EtapeVarianceEcartTypeDispersion";
import { EtapeBtIntervalle } from "./components/EtapeBtIntervalle";
import { EtapeBtPourcent } from "./components/EtapeBtPourcent";
import { Katex } from "./components/Katex";
import { formatEcartTypeAttendueTexte, formatTableauAttenduTexte, formatVarianceAttendueTexte } from "./ui/formatDispersion";
import { formatTermesCinqNombresLatex } from "./ui/formatBoiteMoustaches";
import {
  formatLectureAttendueTexte,
  formatMedianeAttendueTexte,
  formatMinMaxModeAttendueTexte,
  formatPolygoneAttenduTexte,
  formatQ1AttendueTexte,
  formatQ3AttendueTexte,
  formatSyntheseAttendueTexte,
  LABEL_X_MAX,
  LABEL_X_MIN,
  surlignageSeuilTable,
} from "./ui/formatMediane";
import { formatCentresAttendusTexte, formatSommesAttenduesTexte } from "./ui/formatMoyennePonderee";
import { formatBtIntervalleAttenduTexte, formatBtPourcentAttenduTexte, formatEnonceTexte } from "./ui/formatExerciceSynthese";
import { SegmentsInline } from "./components/SegmentsInline";
import { RecapitulatifPanel } from "./components/RecapitulatifPanel";
import { calculerRecapitulatifExerciceSynthese } from "./ui/recapitulatifExerciceSynthese";
import { EnTeteExercice } from "./components/EnTeteExercice";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { TableEffectifsDiscrete } from "./components/TableEffectifsDiscrete";
import { TableEffectifsClasses } from "./components/TableEffectifsClasses";
import { pasCommun } from "./generateurs/bienaymeTchebychev/echelleContexte";
import { nombreFrTypo } from "./ui/nombreFr";
import { casParticulierFacultatif, sansCasParticulier, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilExerciceSynthese } from "./generateurs/profilsEvaluationStatistique";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("gen35", profilExerciceSynthese);

const REGLAGES_DEMO: ReglagesSession = {
  nombreExercices: 1,
  tentativesMax: 3,
  affichageReponseApresEchec: true,
  affichageExplication: true,
};


function nouvelleSession(): EtatSessionExerciceSynthese {
  return demarrerSessionExerciceSynthese(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceSynthese));
}

/** Première session : si l'URL porte `?code=` (QR code d'une feuille d'exercices), rouvre EXACTEMENT
 * l'exercice imprimé — mêmes fonctions et même catalogue que l'adaptateur d'export ; les exercices
 * suivants sont tirés normalement. */
function sessionInitiale(): EtatSessionExerciceSynthese {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  let premier = true;
  return demarrerSessionExerciceSynthese(REGLAGES_DEMO, () => {
    if (!premier) return tirerSansCasParticulier(CAS, genererExerciceSynthese);
    premier = false;
    return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceSynthese, (id) => construireAvecVarianteId(id as VarianteExerciceSynthese));
  });
}

/** Écrans nécessitant un calcul décimal non fourni par l'énoncé — moyenne pondérée (quotient),
 * variance/écart-type (racine carrée), et bornes de l'intervalle de Bienaymé-Tchebychev (arithmétique
 * décimale sur x̄/σ déjà confirmés) ; les autres écrans (centres, sommes, tableau, médiane/quartiles,
 * lecture graphique, boîte à moustaches, btPourcent — k fixé à 2, résultat toujours 75) restent exacts
 * ou fournis par l'énoncé. */
const PHASES_CALCULATRICE = new Set<PhaseExerciceSynthese>(["quotient", "varianceEcartType", "btIntervalle"]);

/** Segments de la barre de puces — réutilise `SEQUENCES[exercice.variante]` (même séquence réelle
 * que le moteur, jamais une deuxième reconstitution) et `etat.scoresAccumules[phase]` (écrans déjà
 * clos de CET exercice — `revele`/`niveauAide` déjà calculés par le moteur). "btPourcent" (dernière
 * phase des 2 séquences) n'a jamais besoin de sa propre branche "close" : jamais consultée comme
 * phase passée. Puces cliquables : chaque écran clos ouvre sa fiche de consultation
 * (`FicheReponseEcran`, même patron que gen5). */
function calculerSegmentsProgression(etat: EtatSessionExerciceSynthese): EtatPuceProgression[] {
  const sequence = SEQUENCES[etat.exerciceCourant.variante];
  const indexCourant = sequence.indexOf(etat.phase);
  return sequence.map((phase, index) => {
    if (index === indexCourant) return "courante";
    if (index > indexCourant) return "a-venir";
    const ecran = etat.scoresAccumules[phase]!;
    if (ecran.revele) return "revele";
    return ecran.niveauAide > 0 ? "aide" : "correcte";
  });
}

/** Titre de la fiche de consultation d'un écran clos (puce cliquable). */
const TITRE_ECRAN: Record<PhaseExerciceSynthese, string> = {
  centres: "Centres des classes",
  sommes: "Sommes",
  quotient: "Moyenne pondérée",
  mediane: "Médiane",
  q1: "Premier quartile",
  q3: "Troisième quartile",
  minMaxMode: "Minimum, maximum et mode",
  polygone: "Polygone des effectifs cumulés",
  lectureMediane: "Lecture de la médiane",
  lectureQ1: "Lecture du premier quartile",
  lectureQ3: "Lecture du troisième quartile",
  synthese: "Synthèse",
  boxplot: "Boîte à moustaches",
  tableau: "Tableau de dispersion",
  varianceEcartType: "Variance et écart-type",
  btIntervalle: "Intervalle de Bienaymé-Tchebychev",
  btPourcent: "% minimal garanti",
};

const LIBELLE_CHAMP: Record<string, string> = {
  seuil: "seuil",
  mediane: "médiane",
  q1: "Q₁",
  q3: "Q₃",
  min: "min",
  max: "max",
  modes: "mode(s)",
  mode: "mode",
  produits: "produits",
  sommeN: "Σnᵢ",
  sommeXN: "Σxᵢnᵢ",
  sommeProduits: "Σ(xᵢ − x̄)²nᵢ",
  variance: "V",
  ecartType: "σ",
  xMin: "x min",
  xMax: "x max",
  etendue: "étendue",
  classeModale: "classe modale",
};

/** Réponse saisie, rendue lisible pour la fiche de consultation — les écrans repris de gen32/33/34/36
 * soumettent des formes variées (texte, liste, objet de champs, points du polygone). */
function formaterReponseSaisie(valeur: unknown): string {
  if (valeur === null || valeur === undefined || valeur === "") return "—";
  if (typeof valeur === "string") return valeur;
  if (typeof valeur === "number") return nombreFrTypo(valeur);
  if (Array.isArray(valeur)) return valeur.map(formaterReponseSaisie).join(" ; ");
  if (typeof valeur === "object") {
    const objet = valeur as Record<string, unknown>;
    if ("x" in objet && "y" in objet) return `(${formaterReponseSaisie(objet.x)} ; ${formaterReponseSaisie(objet.y)})`;
    if ("borneInf" in objet && "borneSup" in objet) return `[${formaterReponseSaisie(objet.borneInf)} ; ${formaterReponseSaisie(objet.borneSup)}]`;
    return Object.entries(objet)
      .map(([cle, v]) => `${LIBELLE_CHAMP[cle] ?? cle} = ${cle === "classeModale" && typeof v === "number" ? `n° ${v + 1}` : formaterReponseSaisie(v)}`)
      .join(", ");
  }
  return String(valeur);
}

/** Réponse attendue à afficher dans `ValidationEcran` pour la phase QUI VIENT DE SE TERMINER —
 * reprend tel quel le contenu de chaque bloc `answer-reveal` de l'ancien `ResultatPanelExerciceSynthese.tsx`
 * (seules les gardes `afficherReponseApresEchec`/`resultat.scoreXxx === 0`/`exercice.variante === ...`
 * disparaissent : `ValidationEcran` n'affiche déjà `reponseAttendue` que si `revele`, et la phase en
 * cours détermine déjà sans ambiguïté la variante de l'exercice). */
function reponseAttenduePhase(phase: PhaseExerciceSynthese, exercice: ExerciceSynthese) {
  switch (phase) {
    case "centres": {
      if (exercice.variante !== "classes") return null;
      return <>Centres attendus : {formatCentresAttendusTexte(versMoyennePondereeClasses(exercice))}</>;
    }
    case "sommes":
      return (
        <>
          Sommes attendues : <SegmentsInline segments={formatSommesAttenduesTexte(versMoyennePonderee(exercice))} />
        </>
      );
    case "quotient":
      return <>Moyenne pondérée attendue : {nombreFrTypo(exercice.xBar)}</>;
    case "mediane": {
      if (exercice.variante !== "discrete") return null;
      return <>Médiane attendue : <SegmentsInline segments={formatMedianeAttendueTexte(versMedianeDiscrete(exercice))} /></>;
    }
    case "q1": {
      if (exercice.variante !== "discrete") return null;
      return <>Premier quartile attendu : <SegmentsInline segments={formatQ1AttendueTexte(versMedianeDiscrete(exercice))} /></>;
    }
    case "q3": {
      if (exercice.variante !== "discrete") return null;
      return <>Troisième quartile attendu : <SegmentsInline segments={formatQ3AttendueTexte(versMedianeDiscrete(exercice))} /></>;
    }
    case "minMaxMode": {
      if (exercice.variante !== "discrete") return null;
      return <>Min/max/mode(s) attendus : {formatMinMaxModeAttendueTexte(versMedianeDiscrete(exercice))}</>;
    }
    case "polygone": {
      if (exercice.variante !== "classes") return null;
      return <>Polygone attendu : {formatPolygoneAttenduTexte(versMedianeClasses(exercice))}</>;
    }
    case "lectureMediane": {
      if (exercice.variante !== "classes") return null;
      return <>Médiane attendue (lecture) : <SegmentsInline segments={formatLectureAttendueTexte(versMedianeClasses(exercice), "mediane")} /></>;
    }
    case "lectureQ1": {
      if (exercice.variante !== "classes") return null;
      return <>Premier quartile attendu (lecture) : <SegmentsInline segments={formatLectureAttendueTexte(versMedianeClasses(exercice), "q1")} /></>;
    }
    case "lectureQ3": {
      if (exercice.variante !== "classes") return null;
      return <>Troisième quartile attendu (lecture) : <SegmentsInline segments={formatLectureAttendueTexte(versMedianeClasses(exercice), "q3")} /></>;
    }
    case "synthese": {
      if (exercice.variante !== "classes") return null;
      return (
        <>
          Synthèse attendue : <Katex expression={LABEL_X_MIN} /> = {nombreFrTypo(exercice.xMin)}, <Katex expression={LABEL_X_MAX} /> = {nombreFrTypo(exercice.xMax)},{" "}
          {formatSyntheseAttendueTexte(versMedianeClasses(exercice))}
        </>
      );
    }
    case "boxplot":
      return (
        <>
          Réponse attendue :{" "}
          <span className="equation-box-termes">
            {formatTermesCinqNombresLatex(versBoiteMoustaches(exercice).valeurs).map((terme, i) => (
              <Katex key={i} expression={terme} />
            ))}
          </span>
        </>
      );
    case "tableau":
      return (
        <>
          Sommes attendues : <SegmentsInline segments={formatTableauAttenduTexte(versDispersion(exercice))} />
        </>
      );
    case "varianceEcartType":
      return (
        <>
          Variance attendue : {formatVarianceAttendueTexte(versDispersion(exercice))}, écart-type attendu : {formatEcartTypeAttendueTexte(versDispersion(exercice))}
        </>
      );
    case "btIntervalle":
      return <>Intervalle attendu : {formatBtIntervalleAttenduTexte(exercice)}</>;
    case "btPourcent":
      return <>% minimal attendu : {formatBtPourcentAttenduTexte(exercice)}</>;
  }
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionExerciceSynthese;
  revele: boolean;
}

/**
 * "Exercice de synthèse" (chapitre 4, remplace "Étendue et écart interquartile" à la même
 * position, gen35 — `promptgen35synthese.md`) — UN SEUL dataset (contexte + table x_i/n_i ou
 * classes/effectifs), généré une fois pour toutes, suivi de bout en bout à travers 11 (variante
 * "discrete") ou 13 (variante "classes") écrans REPRIS des générateurs sources (gen32/33/34/36),
 * plus 2 écrans "gen37 adaptés" propres à cet exercice. Seule la phase "btPourcent" est jamais
 * terminale (dernière phase des 2 séquences, `SEQUENCES` — `typesExerciceSynthese.ts`).
 */
export function AppExerciceSynthese() {
  const [etat, setEtat] = useState<EtatSessionExerciceSynthese>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation des écrans clos — une entrée par écran clos, dans l'ordre de `SEQUENCES` (même
   * index que sa puce) ; remise à vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Incrémenté à chaque nouvel exercice : entre dans la `key` des écrans pour que leur état local
   * (champs saisis, nombre de lignes) reparte de zéro — sans lui, « Générer » vers un exercice qui
   * a moins de lignes laissait « Valider » bloqué (même défaut que gen31/gen32, audit chapitre 4). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  function reinitialiserHistorique() {
    setHistorique([]);
    setFicheOuverteIndex(null);
    setNumeroExercice((n) => n + 1);
  }

  function terminerEtape(nouvelEtat: EtatSessionExerciceSynthese, votreReponse: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // "btPourcent" est la seule phase terminale des 2 séquences — à ce moment,
      // `nouvelEtat.scoresAccumules` ne contient PAS encore l'entrée de cette dernière phase
      // (`cloturerExerciceOuSuivant` repart de l'`etat` d'avant sa fusion), donc on lit `revele`
      // sur le `resultats` tout juste construit plutôt que sur `scoresAccumules`.
      const revele =
        etat.phase === "btPourcent" ? nouvelEtat.resultats[nouvelEtat.resultats.length - 1]!.btPourcentRevele : nouvelEtat.scoresAccumules[etat.phase]!.revele;
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      setHistorique((h) => [
        ...h,
        {
          corrigeDetaille: corrigeDetailleEcranCourant(),
          titre: TITRE_ECRAN[etat.phase],
          votreReponse,
          correcte: !revele,
          reponseAttendue: <div className="answer-reveal">{reponseAttenduePhase(etat.phase, etat.exerciceCourant)}</div>,
        },
      ]);
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) reinitialiserHistorique();
    setEtat(enAttente.etatSuivant.terminee ? nouvelleSession() : enAttente.etatSuivant);
    setEnAttente(null);
  }

  function onGenererDev(varianteId: string) {
    setEnAttente(null);
    reinitialiserHistorique();
    setEtat(demarrerSessionExerciceSynthese(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(varianteId as VarianteExerciceSynthese), varianteId)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const recapitulatif = calculerRecapitulatifExerciceSynthese(etat);

  /** Bloc de données centralisé (`EnTeteExercice`) — même tableau, même centralisation que dans
   * `AppMediane` (voir son propre commentaire) ; `niveauAide` y est ici un champ unique partagé
   * par toutes les phases (pas un champ par phase comme dans `AppMediane`). */
  const medianeDiscrete = exercice.variante === "discrete" ? versMedianeDiscrete(exercice) : null;
  const medianeClasses = exercice.variante === "classes" ? versMedianeClasses(exercice) : null;

  const surlignageDiscrete =
    !medianeDiscrete || etat.niveauAide < 2
      ? null
      : phase === "mediane"
        ? surlignageSeuilTable(medianeDiscrete, medianeDiscrete.seuil, medianeDiscrete.indexMediane)
        : phase === "q1"
          ? surlignageSeuilTable(medianeDiscrete, medianeDiscrete.seuilQ1, medianeDiscrete.indexQ1)
          : phase === "q3"
            ? surlignageSeuilTable(medianeDiscrete, medianeDiscrete.seuilQ3, medianeDiscrete.indexQ3)
            : null;

  const blocDonnees =
    medianeDiscrete && (phase === "mediane" || phase === "q1" || phase === "q3") ? (
      <TableEffectifsDiscrete exercice={medianeDiscrete} surlignage={surlignageDiscrete} />
    ) : medianeClasses && (phase === "polygone" || phase === "synthese") ? (
      <TableEffectifsClasses exercice={medianeClasses} />
    ) : null;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeExerciceSynthese(exercice), lettrePhaseExerciceSynthese(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <div className="answer-reveal">{reponseAttenduePhase(phase, exercice)}</div>,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">Synthèse — Statistique descriptive complète</h1>
        <p className="app-subtitle">Chapitre 4 — Statistiques</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
      </header>

      <main className="card">
        <ProgressionPuces segments={calculerSegmentsProgression(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />

        <div className="card-body">
          <EnTeteExercice consigneGenerale={formatEnonceTexte(exercice)} blocDonnees={blocDonnees} />
          <RecapitulatifPanel entrees={recapitulatif} />
          {PHASES_CALCULATRICE.has(phase) && <CalculatriceScientifique />}
          {phase === "centres" && exercice.variante === "classes" ? (
            <EtapeCentresMoyennePonderee
              key={`${numeroExercice}-${phase}`}
              exercice={versMoyennePondereeClasses(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseCentres(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "sommes" ? (
            <EtapeSommesMoyennePonderee
              key={`${numeroExercice}-${phase}`}
              exercice={versMoyennePonderee(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseSommes(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "quotient" ? (
            <EtapeQuotientMoyennePonderee
              key={`${numeroExercice}-${phase}`}
              exercice={versMoyennePonderee(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseQuotient(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "mediane" && exercice.variante === "discrete" ? (
            <EtapeMedianeDiscrete
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeDiscrete(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseMediane(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "q1" && exercice.variante === "discrete" ? (
            <EtapeQ1Mediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeDiscrete(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseQ1(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "q3" && exercice.variante === "discrete" ? (
            <EtapeQ3Mediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeDiscrete(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseQ3(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "minMaxMode" && exercice.variante === "discrete" ? (
            <EtapeMinMaxModeMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeDiscrete(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseMinMaxMode(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "polygone" && exercice.variante === "classes" ? (
            <EtapePolygoneMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeClasses(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(points) => terminerEtape(soumettreReponsePolygone(etat, points), formaterReponseSaisie(points))}
              validation={validation}
            />
          ) : phase === "lectureMediane" && exercice.variante === "classes" ? (
            <EtapeLectureMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeClasses(exercice)}
              parametre="mediane"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseLecture(etat, "mediane", texte), formaterReponseSaisie(texte))}
              validation={validation}
            />
          ) : phase === "lectureQ1" && exercice.variante === "classes" ? (
            <EtapeLectureMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeClasses(exercice)}
              parametre="q1"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseLecture(etat, "q1", texte), formaterReponseSaisie(texte))}
              validation={validation}
            />
          ) : phase === "lectureQ3" && exercice.variante === "classes" ? (
            <EtapeLectureMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeClasses(exercice)}
              parametre="q3"
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseLecture(etat, "q3", texte), formaterReponseSaisie(texte))}
              validation={validation}
            />
          ) : phase === "synthese" && exercice.variante === "classes" ? (
            <EtapeSyntheseMediane
              key={`${numeroExercice}-${phase}`}
              exercice={versMedianeClasses(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseSynthese(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "boxplot" ? (
            <EtapeConstruction
              key={`${numeroExercice}-${phase}`}
              exercice={versBoiteMoustaches(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseBoxplot(etat, reponse), formaterReponseSaisie(reponse))}
              // Cran du glissement = plus grand pas commun des 5 valeurs attendues (entiers, multiples de
              // l'unité d'échelle du contexte, ou quartiles arrondis au palier de lecture).
              pas={pasCommun(Object.values(versBoiteMoustaches(exercice).valeurs))}
              validation={validation}
            />
          ) : phase === "tableau" ? (
            <EtapeTableauDispersion
              key={`${numeroExercice}-${phase}`}
              exercice={versDispersion(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseTableau(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "varianceEcartType" ? (
            <EtapeVarianceEcartTypeDispersion
              key={`${numeroExercice}-${phase}`}
              exercice={versDispersion(exercice)}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseVarianceEcartType(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : phase === "btIntervalle" ? (
            <EtapeBtIntervalle
              key={`${numeroExercice}-${phase}`}
              exercice={exercice}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseBtIntervalle(etat, reponse), formaterReponseSaisie(reponse))}
              validation={validation}
            />
          ) : (
            <EtapeBtPourcent
              key={`${numeroExercice}-${phase}`}
              exercice={exercice}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseBtPourcent(etat, texte), formaterReponseSaisie(texte))}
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
